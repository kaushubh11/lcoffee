import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { addDays, cafeNow, slotsFor, hoursSummary, SEATS_PER_SLOT } from '../shared/booking.js';
import { createReservation } from './reservations.js';
import { MenuItem, Reservation, Slot } from './models.js';
import { createApp } from './app.js';
import { seedOnce } from './seed.js';

process.env.ADMIN_PASSWORD = 'test-password';
let mongo, server, base, cookie;
const date = addDays(cafeNow().date, 7);
const guest = { name: 'Asha', email: 'asha@example.com', phone: '+977 9800000000', date, time: '12:00', guests: 4 };

const call = async (method, path, body, auth) => {
  const res = await fetch(base + path, {
    method, headers: { 'Content-Type': 'application/json', ...(auth ? { cookie } : {}) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, body: await res.json(), headers: res.headers };
};

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri('test'));
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
  await seedOnce();
  await new Promise((r) => { server = createApp().listen(0, r); });
  base = `http://127.0.0.1:${server.address().port}/api`;
});
after(async () => { server?.close(); await mongoose.disconnect(); await mongo?.stop(); });

test('booking rules', () => {
  const now = { date: '2026-12-30', time: '18:10' }; // a Wednesday
  assert.deepEqual(slotsFor('2026-12-30', now), ['18:30', '19:00']);
  assert.equal(slotsFor('2026-12-31', now)[0], '08:00');
  assert.deepEqual(slotsFor('2026-12-29', now), []);
  assert.deepEqual(slotsFor('2027-06-01', now), []);
  assert.deepEqual(slotsFor('2026-02-31', now), []);
  assert.deepEqual(cafeNow(new Date('2026-12-30T18:30:00Z')), { date: '2026-12-31', time: '00:15' });
  assert.equal(hoursSummary()[0].days, 'Monday – Friday');
});

test('servers starting together do not copy the starter content twice', async () => {
  const content = ['MenuItem', 'Post', 'GalleryItem', 'Testimonial', 'Faq'].map((name) => mongoose.model(name));
  await Promise.all([...content, mongoose.model('Meta')].map((m) => m.deleteMany({})));
  await Promise.all(Array.from({ length: 5 }, () => seedOnce()));
  assert.deepEqual(await Promise.all(content.map((m) => m.countDocuments())), [20, 3, 12, 4, 8]);
});

test('content is seeded once and deletions stay deleted', async () => {
  const { body } = await call('GET', '/content');
  assert.equal(body.menu.length, 20);
  assert.equal(body.posts.length, 3);
  assert.equal(body.posts[0].publishedAt.slice(0, 10), '2026-09-28');
  assert.ok(body.menu[0].id && !body.menu[0]._id);
  await MenuItem.deleteMany({ category: 'food' });
  assert.equal(await seedOnce(), false);
  assert.equal(await MenuItem.countDocuments(), 14);
});

test('a slot can never be overbooked, even by simultaneous requests', async () => {
  const results = await Promise.all(Array.from({ length: 15 }, () => createReservation(guest)));
  assert.equal(results.filter((r) => r.status === 201).length, SEATS_PER_SLOT / 4);
  assert.equal(results.filter((r) => r.status === 409).length, 15 - SEATS_PER_SLOT / 4);
  const { body } = await call('GET', `/availability?date=${date}`);
  assert.equal(body.slots.find((s) => s.time === '12:00').seatsLeft, 0);
});

test('invalid bookings and messages are rejected', async () => {
  const bad = await call('POST', '/reservations', { ...guest, email: 'nope', guests: 99, time: '03:00' });
  assert.equal(bad.status, 400);
  assert.deepEqual(Object.keys(bad.body.errors).sort(), ['email', 'guests', 'time']);
  assert.equal((await call('POST', '/reservations', { ...guest, date: { $gt: '' } })).status, 400);
  assert.equal((await call('POST', '/messages', { name: 'A', email: { $gt: '' } })).status, 400);
  assert.equal((await call('POST', '/messages', { name: 'A', email: 'a@b.co', subject: 'Hi', message: 'Hello' })).status, 201);
});

test('admin routes need a valid session', async () => {
  for (const [m, p] of [['GET', '/admin/reservations'], ['GET', '/admin/messages'], ['GET', '/admin/overview'], ['POST', '/admin/content/menu']]) {
    assert.equal((await call(m, p, m === 'POST' ? {} : undefined)).status, 401, p);
  }
  cookie = `lc_admin=${Date.now() + 1e6}.forged`;
  assert.equal((await call('GET', '/admin/overview', undefined, true)).status, 401);
  assert.equal((await call('POST', '/admin/login', { password: 'wrong' })).status, 401);
  const ok = await call('POST', '/admin/login', { password: 'test-password' });
  assert.equal(ok.status, 200);
  cookie = ok.headers.get('set-cookie').split(';')[0];
  assert.match(ok.headers.get('set-cookie'), /HttpOnly.*SameSite=Strict/i);
  assert.equal((await call('GET', '/admin/overview', undefined, true)).body.unread, 1);
});

test('cancelling frees seats exactly once and restoring claims them', async () => {
  const r = await Reservation.findOne({ date, time: '12:00' });
  const set = (status) => call('PATCH', `/admin/reservations/${r.id}`, { status }, true);
  const seats = async () => (await Slot.findById(`${date}|12:00`)).seats;
  await Promise.all([set('cancelled'), set('cancelled')]);
  assert.equal(await seats(), SEATS_PER_SLOT - 4);
  assert.equal((await call('POST', '/reservations', guest)).status, 201);
  assert.equal((await set('confirmed')).status, 409); // seats were taken meanwhile
  assert.equal(await seats(), SEATS_PER_SLOT);
  assert.equal((await set('nonsense')).status, 400);
});

test('content can be created, edited, validated and deleted', async () => {
  const url = '/admin/content/menu';
  const bad = await call('POST', url, { name: 'X', category: 'coffee', composition: 'x', price: -1, image: 'javascript:alert(1)' }, true);
  assert.deepEqual(Object.keys(bad.body.errors).sort(), ['image', 'price']);
  const made = await call('POST', url, { name: 'Cortado', category: 'coffee', composition: 'x', price: 4, image: 'https://example.com/a.jpg' }, true);
  assert.equal(made.status, 201);
  const edited = await call('PUT', `${url}/${made.body.id}`, { ...made.body, price: 4.5, available: false }, true);
  assert.equal(edited.body.price, 4.5);
  assert.equal(edited.body.available, false);
  assert.equal((await call('DELETE', `${url}/${made.body.id}`, undefined, true)).status, 200);
  assert.equal((await call('GET', '/admin/content/constructor', undefined, true)).status, 404);
  const dup = await call('POST', '/admin/content/posts', { title: 'T', slug: 'art-behind-perfect-espresso', category: 'c', excerpt: 'e', image: '/a.png', content: ['x'], publishedAt: '2026-01-01' }, true);
  assert.equal(dup.status, 409);
  assert.ok(dup.body.errors.slug);
});
