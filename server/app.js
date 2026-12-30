import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import mongoose from 'mongoose';
import { rateLimit } from 'express-rate-limit';
import { cafeNow, isDate } from '../shared/booking.js';
import {
  MenuItem, Post, GalleryItem, Testimonial, Faq, Reservation, Message, RESERVATION_STATUSES,
} from './models.js';
import { availability, createReservation, setStatus } from './reservations.js';
import { login, logout, requireAdmin } from './auth.js';

// Collections staff can edit in the dashboard, and the order they are listed in.
const CONTENT = {
  menu: [MenuItem, { category: 1, order: 1, _id: 1 }],
  posts: [Post, { publishedAt: -1 }],
  gallery: [GalleryItem, { order: 1, _id: 1 }],
  testimonials: [Testimonial, { order: 1, _id: 1 }],
  faqs: [Faq, { order: 1, _id: 1 }],
};
const PAGE_SIZE = 50;

const limiter = (limit, minutes) => rateLimit({
  limit, windowMs: minutes * 60_000, standardHeaders: true, legacyHeaders: false,
  message: { error: 'Too many attempts. Please wait a few minutes and try again.' },
});

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY));
  app.use(express.json({ limit: '200kb' }));

  const api = express.Router();
  app.use('/api', api);
  api.use((_req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

  // ── Public ────────────────────────────────────────────────────────────────
  api.get('/health', (_req, res) => {
    const up = mongoose.connection.readyState === 1;
    res.status(up ? 200 : 503).json({ database: up ? 'connected' : 'disconnected' });
  });

  api.get('/content', async (_req, res) => {
    const entries = await Promise.all(Object.entries(CONTENT).map(async ([key, [Model, sort]]) =>
      [key, await Model.find(key === 'posts' ? { published: true } : {}).sort(sort)]));
    res.json(Object.fromEntries(entries));
  });

  api.get('/availability', async (req, res) => {
    if (!isDate(req.query.date)) return res.status(400).json({ error: 'A valid date is required.' });
    return res.json({ slots: await availability(req.query.date) });
  });

  api.post('/reservations', limiter(20, 60), async (req, res) => {
    const result = await createReservation(req.body ?? {});
    if (result.errors) return res.status(result.status).json({ errors: result.errors });
    const { reference, name, date, time, guests } = result.reservation;
    return res.status(201).json({ reference, name, date, time, guests });
  });

  api.post('/messages', limiter(20, 60), async (req, res) => {
    const { name, email, subject, message } = req.body ?? {};
    await Message.create({ name, email, subject, message });
    res.status(201).json({ ok: true });
  });

  // ── Staff only ────────────────────────────────────────────────────────────
  api.post('/admin/login', limiter(10, 15), login);
  api.post('/admin/logout', logout);

  const admin = express.Router();
  api.use('/admin', requireAdmin, admin);

  admin.param('id', (_req, res, next, id) =>
    (mongoose.isObjectIdOrHexString(id) ? next() : res.status(404).json({ error: 'Not found.' })));

  admin.get('/overview', async (_req, res) => {
    const today = cafeNow().date;
    const [pending, unread, todays] = await Promise.all([
      Reservation.countDocuments({ status: 'pending', date: { $gte: today } }),
      Message.countDocuments({ read: false }),
      Reservation.aggregate([
        { $match: { date: today, status: { $ne: 'cancelled' } } },
        { $group: { _id: null, bookings: { $sum: 1 }, guests: { $sum: '$guests' } } },
      ]),
    ]);
    res.json({ pending, unread, bookingsToday: todays[0]?.bookings ?? 0, guestsToday: todays[0]?.guests ?? 0 });
  });

  const pageOf = (req) => Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const paged = async (Model, filter, sort, page) => {
    const [items, total] = await Promise.all([
      Model.find(filter).sort(sort).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE),
      Model.countDocuments(filter),
    ]);
    return { items, total, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
  };

  admin.get('/reservations', async (req, res) => {
    const today = cafeNow().date;
    const { view, status, date } = req.query;
    const filter = view === 'past' ? { date: { $lt: today } } : { date: { $gte: today } };
    if (isDate(date)) filter.date = date;
    if (RESERVATION_STATUSES.includes(status)) filter.status = status;
    const dir = view === 'past' ? -1 : 1;
    res.json(await paged(Reservation, filter, { date: dir, time: dir, _id: 1 }, pageOf(req)));
  });

  admin.patch('/reservations/:id', async (req, res) => {
    const status = req.body?.status;
    if (!RESERVATION_STATUSES.includes(status)) return res.status(400).json({ error: 'Unknown status.' });
    const result = await setStatus(req.params.id, status);
    return res.status(result.status).json(result.error ? { error: result.error } : result.reservation);
  });

  admin.get('/messages', async (req, res) => {
    res.json(await paged(Message, {}, { createdAt: -1 }, pageOf(req)));
  });
  admin.patch('/messages/:id', async (req, res) => {
    const doc = await Message.findByIdAndUpdate(req.params.id, { read: req.body?.read === true }, { returnDocument: 'after' });
    return doc ? res.json(doc) : res.status(404).json({ error: 'Not found.' });
  });
  admin.delete('/messages/:id', async (req, res) => {
    const doc = await Message.findByIdAndDelete(req.params.id);
    return doc ? res.json({ ok: true }) : res.status(404).json({ error: 'Not found.' });
  });

  const content = express.Router({ mergeParams: true });
  admin.use('/content/:collection', (req, res, next) => {
    if (!Object.hasOwn(CONTENT, req.params.collection)) return res.status(404).json({ error: 'Not found.' });
    [req.Model, req.sort] = CONTENT[req.params.collection];
    return next();
  }, content);

  content.param('id', (_req, res, next, id) =>
    (mongoose.isObjectIdOrHexString(id) ? next() : res.status(404).json({ error: 'Not found.' })));
  content.get('/', async (req, res) => res.json({ items: await req.Model.find().sort(req.sort) }));
  content.post('/', async (req, res) => {
    const { _id, id, ...data } = req.body ?? {};
    res.status(201).json(await req.Model.create(data));
  });
  content.put('/:id', async (req, res) => {
    const doc = await req.Model.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: 'Not found.' });
    const { _id, id, createdAt, updatedAt, ...data } = req.body ?? {};
    return res.json(await doc.set(data).save());
  });
  content.delete('/:id', async (req, res) => {
    const doc = await req.Model.findByIdAndDelete(req.params.id);
    return doc ? res.json({ ok: true }) : res.status(404).json({ error: 'Not found.' });
  });

  api.use((_req, res) => res.status(404).json({ error: 'Not found.' }));

  // ── Built website (npm run build && npm start) ────────────────────────────
  const dist = fileURLToPath(new URL('../dist', import.meta.url));
  if (existsSync(dist)) {
    app.use(express.static(dist));
    app.get('/{*path}', (_req, res) => res.sendFile('index.html', { root: dist }));
  }

  app.use((err, _req, res, _next) => {
    if (err instanceof mongoose.Error.ValidationError) {
      const errors = Object.fromEntries(Object.entries(err.errors).map(([k, e]) =>
        [k, e.name === 'CastError' ? 'This value is not valid.' : e.message]));
      return res.status(400).json({ errors });
    }
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern ?? {})[0] ?? 'slug';
      return res.status(409).json({ errors: { [field]: 'This is already in use.' } });
    }
    if (err.status >= 400 && err.status < 500) return res.status(err.status).json({ error: 'Invalid request.' });
    console.error(err);
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  });

  return app;
}
