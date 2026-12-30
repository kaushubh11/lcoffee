// Opening hours and booking rules. Used by BOTH the website and the API, so the
// hours guests read are always the hours the server enforces.

export const TIME_ZONE = 'Asia/Kathmandu';
export const SLOT_MINUTES = 30;
export const LAST_SEATING_MINUTES = 60; // last table is seated this long before closing
export const SEATS_PER_SLOT = 24;       // guests that can arrive in one slot
export const MAX_GUESTS = 12;           // larger parties are asked to call
export const MAX_DAYS_AHEAD = 60;

// Index = weekday, 0 is Sunday. Use null for a day you are closed.
export const HOURS = [
  { open: '09:00', close: '18:00' },
  { open: '08:00', close: '20:00' },
  { open: '08:00', close: '20:00' },
  { open: '08:00', close: '20:00' },
  { open: '08:00', close: '20:00' },
  { open: '08:00', close: '20:00' },
  { open: '09:00', close: '21:00' },
];

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const toMinutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
const toTime = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

// '18:30' -> '06:30 PM'
export const formatTime = (t) => {
  const h = Number(t.slice(0, 2));
  return `${String(h % 12 || 12).padStart(2, '0')}:${t.slice(3)} ${h < 12 ? 'AM' : 'PM'}`;
};

export const formatDate = (date) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  });

const hoursLabel = (h) => (h ? `${formatTime(h.open)} – ${formatTime(h.close)}` : 'Closed');

// Monday-first list with identical neighbouring days merged: 'Monday – Friday'
export const hoursSummary = () => {
  const groups = [];
  for (const d of [1, 2, 3, 4, 5, 6, 0]) {
    const time = hoursLabel(HOURS[d]);
    const last = groups.at(-1);
    if (last?.time === time) last.to = DAYS[d];
    else groups.push({ from: DAYS[d], to: DAYS[d], time });
  }
  return groups.map(({ from, to, time }) => ({ days: from === to ? from : `${from} – ${to}`, time }));
};

// Current date and time at the café, wherever the visitor or server is.
export const cafeNow = (now = new Date()) => {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: TIME_ZONE, hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
    }).formatToParts(now).map((p) => [p.type, p.value]),
  );
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
};

export const addDays = (date, n) => {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

export const isDate = (date) => {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const d = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === date;
};

export const todayHoursLabel = () =>
  hoursLabel(HOURS[new Date(`${cafeNow().date}T00:00:00Z`).getUTCDay()]);

// Bookable times for a date. Empty when closed, in the past or too far ahead.
export const slotsFor = (date, now = cafeNow()) => {
  if (!isDate(date) || date < now.date || date > addDays(now.date, MAX_DAYS_AHEAD)) return [];
  const hours = HOURS[new Date(`${date}T00:00:00Z`).getUTCDay()];
  if (!hours) return [];
  const slots = [];
  for (let m = toMinutes(hours.open); m <= toMinutes(hours.close) - LAST_SEATING_MINUTES; m += SLOT_MINUTES) {
    const t = toTime(m);
    if (date > now.date || t > now.time) slots.push(t);
  }
  return slots;
};

// First day that still has a bookable time.
export const firstOpenDate = () => {
  const { date } = cafeNow();
  for (let i = 0; i <= MAX_DAYS_AHEAD; i += 1) {
    if (slotsFor(addDays(date, i)).length) return addDays(date, i);
  }
  return date;
};

// Is the café open right now, and when does that next change?
export const openStatus = (now = cafeNow()) => {
  const weekday = new Date(`${now.date}T00:00:00Z`).getUTCDay();
  const today = HOURS[weekday];
  if (today && now.time >= today.open && now.time < today.close) {
    return { open: true, label: `Open now until ${formatTime(today.close)}` };
  }
  if (today && now.time < today.open) return { open: false, label: `Opens today at ${formatTime(today.open)}` };
  for (let i = 1; i <= 7; i += 1) {
    const next = HOURS[(weekday + i) % 7];
    if (next) {
      const day = i === 1 ? 'tomorrow' : DAYS[(weekday + i) % 7];
      return { open: false, label: `Closed, opens ${day} at ${formatTime(next.open)}` };
    }
  }
  return { open: false, label: 'Closed' };
};
