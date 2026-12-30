import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Field from '../common/Field';
import { MAX_DAYS_AHEAD, MAX_GUESTS, addDays, cafeNow, firstOpenDate, formatTime, slotsFor } from '../../../shared/booking';

// Home page shortcut: pick a table here, finish on /reservation, which checks live seats.
const QuickBook = () => {
  const navigate = useNavigate();
  const today = cafeNow().date;
  const [guests, setGuests] = useState('2');
  const [date, setDate] = useState(firstOpenDate);
  const [time, setTime] = useState('');
  const slots = slotsFor(date);

  const submit = (e) => {
    e.preventDefault();
    navigate(`/reservation?${new URLSearchParams({ guests, date, time: slots.includes(time) ? time : '' })}`);
  };

  return (
    <section aria-label="Quick booking" className="relative z-20 lg:-mt-14 lg:px-8">
      <form onSubmit={submit} className="max-w-6xl mx-auto grid grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] items-end gap-4 bg-charcoal border border-border-dark px-4 sm:px-8 py-6 lg:shadow-2xl">
        <Field as="select" id="quick-guests" label="Guests" value={guests} onChange={(e) => setGuests(e.target.value)}>
          {Array.from({ length: MAX_GUESTS }, (_, i) => <option key={i} value={i + 1}>{i + 1} {i ? 'guests' : 'guest'}</option>)}
        </Field>
        <Field id="quick-date" type="date" label="Date" min={today} max={addDays(today, MAX_DAYS_AHEAD)} value={date} onChange={(e) => setDate(e.target.value)} />
        <Field as="select" id="quick-time" label="Time" className="max-lg:col-span-2" value={slots.includes(time) ? time : ''} onChange={(e) => setTime(e.target.value)}>
          <option value="">{slots.length ? 'Any time' : 'No times on this day'}</option>
          {slots.map((t) => <option key={t} value={t}>{formatTime(t)}</option>)}
        </Field>
        <button type="submit" className="max-lg:col-span-2 px-8 py-3.5 bg-coffee-gold text-matte-black font-jakarta font-bold text-sm hover:bg-warm-amber transition-colors">
          Find a table
        </button>
      </form>
    </section>
  );
};

export default QuickBook;
