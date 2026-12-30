import { randomInt } from 'node:crypto';
import { SEATS_PER_SLOT, MAX_GUESTS, slotsFor } from '../shared/booking.js';
import { Reservation, Slot } from './models.js';

const slotId = (r) => `${r.date}|${r.time}`;

// Claims seats in one atomic step, so two guests can never take the last table.
// When the slot is too full the filter misses, the upsert collides with the
// existing _id, and the duplicate-key error means "full".
async function claim(r) {
  const attempt = () => Slot.updateOne(
    { _id: slotId(r), seats: { $lte: SEATS_PER_SLOT - r.guests } },
    { $inc: { seats: r.guests } },
    { upsert: true },
  );
  try {
    await attempt();
    return true;
  } catch (err) {
    if (err.code !== 11000) throw err;
  }
  // The collision may instead be two first bookings racing to create the slot: try once more.
  try {
    await attempt();
    return true;
  } catch (err) {
    if (err.code === 11000) return false;
    throw err;
  }
}

const release = (r) => Slot.updateOne({ _id: slotId(r) }, { $inc: { seats: -r.guests } });

export async function availability(date) {
  const times = slotsFor(date);
  const taken = await Slot.find({ _id: { $in: times.map((t) => `${date}|${t}`) } }).lean();
  const seats = new Map(taken.map((s) => [s._id, s.seats]));
  return times.map((time) => ({ time, seatsLeft: Math.max(0, SEATS_PER_SLOT - (seats.get(`${date}|${time}`) ?? 0)) }));
}

const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no look-alikes such as 0/O or 1/I/L
const newReference = () => `LC-${Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('')}`;

export async function createReservation(body) {
  const { name, email, phone, date, time, message } = body;
  const doc = new Reservation({ reference: newReference(), name, email, phone, date, time, message, guests: body.guests });

  const errors = {};
  for (const [field, e] of Object.entries((await doc.validate().catch((err) => err))?.errors ?? {})) errors[field] = e.message;
  if (!Number.isInteger(doc.guests) || doc.guests < 1 || doc.guests > MAX_GUESTS) {
    errors.guests = `Please choose between 1 and ${MAX_GUESTS} guests.`;
  }
  const slots = slotsFor(doc.date);
  if (!slots.length) errors.date = 'We cannot take bookings for that date.';
  else if (!slots.includes(doc.time)) errors.time = 'That time is not available. Please choose another.';
  if (Object.keys(errors).length) return { status: 400, errors };

  if (!(await claim(doc))) {
    return { status: 409, errors: { time: 'That time has just filled up. Please choose another.' } };
  }
  try {
    await doc.save();
  } catch (err) {
    await release(doc);
    throw err;
  }
  return { status: 201, reservation: doc };
}

// Cancelling frees the seats; restoring a cancelled booking must win them back.
export async function setStatus(id, status) {
  const current = await Reservation.findById(id);
  if (!current) return { status: 404, error: 'Reservation not found.' };
  if (current.status === status) return { status: 200, reservation: current };

  const restoring = current.status === 'cancelled';
  if (restoring && !(await claim(current))) {
    return { status: 409, error: 'That time is now full, so this booking cannot be restored.' };
  }
  // Matching on the old status stops two staff members from freeing the same seats twice.
  const updated = await Reservation.findOneAndUpdate(
    { _id: id, status: current.status }, { status }, { returnDocument: 'after', runValidators: true },
  );
  if (!updated) {
    if (restoring) await release(current);
    return { status: 409, error: 'Someone else just changed this booking. Refresh and try again.' };
  }
  if (status === 'cancelled') await release(current);
  return { status: 200, reservation: updated };
}
