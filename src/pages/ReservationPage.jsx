import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, MapPin, Phone, Mail, CheckCircle2 } from 'lucide-react';
import PageHero from '../components/common/PageHero';
import Field, { focusFirstError } from '../components/common/Field';
import { api } from '../lib/api';
import {
  MAX_DAYS_AHEAD, MAX_GUESTS, addDays, cafeNow, firstOpenDate, formatDate, formatTime, hoursSummary, slotsFor,
} from '../../shared/booking';
import { fadeUp, viewport } from '../lib/animations';

const workingHours = hoursSummary();
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

const emptyForm = () => ({ name: '', email: '', phone: '', guests: '2', date: firstOpenDate(), time: '', message: '' });

// Choices carried over from the home page booking bar or a dish: ?guests=&date=&time=&item=
const formFrom = (params) => {
  const form = emptyForm();
  const guests = Number(params.get('guests'));
  if (Number.isInteger(guests) && guests >= 1 && guests <= MAX_GUESTS) form.guests = String(guests);
  if (slotsFor(params.get('date')).length) form.date = params.get('date');
  form.time = params.get('time') ?? '';
  const item = params.get('item');
  if (item) form.message = `We would like to try the ${item.slice(0, 80)}.`;
  return form;
};

// The next few days with open tables, for one-tap picking
const nextDays = (today) => Array.from({ length: 10 }, (_, i) => addDays(today, i)).filter((d) => slotsFor(d).length).slice(0, 5);
const dayName = (date, today) => {
  if (date === today) return 'Today';
  if (date === addDays(today, 1)) return 'Tomorrow';
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
};

const TimePicker = ({ slots, guests, value, onChange, error, failed, onRetry }) => (
  <fieldset data-invalid={Boolean(error)} aria-describedby={error ? 'res-time-error' : undefined}>
    <legend className="font-jakarta font-medium text-off-white text-sm mb-2">Time</legend>
    {failed && (
      <p className="font-jakarta text-muted-text text-sm" role="alert">
        We could not load available times.{' '}
        <button type="button" onClick={onRetry} className="text-coffee-gold underline underline-offset-4">Try again</button>
        {' '}or call <a href="tel:+97715522334" className="text-coffee-gold underline underline-offset-4">+977 01-5522334</a>.
      </p>
    )}
    {!failed && !slots && <p className="font-jakarta text-muted-text text-sm py-3" role="status">Loading times…</p>}
    {slots?.length === 0 && (
      <p className="font-jakarta text-muted-text text-sm py-3" role="status">No times left on this date. Please pick another day.</p>
    )}
    {slots?.length > 0 && (
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
        {slots.map(({ time, seatsLeft }) => {
          const full = seatsLeft < guests;
          return (
            <label key={time} className="relative">
              <input type="radio" name="time" value={time} checked={value === time} disabled={full} onChange={onChange} className="peer sr-only" />
              <span className="flex flex-col items-center justify-center min-h-12 border border-[#3A3A3A] bg-matte-black font-jakarta text-xs text-off-white cursor-pointer
                transition-colors duration-200 hover:border-coffee-gold
                peer-checked:bg-coffee-gold peer-checked:border-coffee-gold peer-checked:text-matte-black peer-checked:font-bold
                peer-focus-visible:ring-2 peer-focus-visible:ring-coffee-gold peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-charcoal
                peer-disabled:text-[#7A7A7A] peer-disabled:border-border-dark peer-disabled:cursor-not-allowed">
                {formatTime(time)}
                {full && <span className="text-xs">Full</span>}
              </span>
            </label>
          );
        })}
      </div>
    )}
    {error && <p id="res-time-error" className="text-red-400 text-xs mt-1.5 font-jakarta">{error}</p>}
  </fieldset>
);

const ReservationPage = () => {
  const [params] = useSearchParams();
  const [form, setForm] = useState(() => formFrom(params));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [booking, setBooking] = useState(null);
  const [saving, setSaving] = useState(false);
  const [times, setTimes] = useState({ date: null, slots: null, failed: false });
  const [reload, setReload] = useState(0);
  const formRef = useRef(null);
  const successRef = useRef(null);

  const today = cafeNow().date;
  const guests = Number(form.guests);
  const current = times.date === form.date;
  const slots = current ? times.slots : null;

  useEffect(() => {
    if (!form.date) return undefined;
    const controller = new AbortController();
    api(`/availability?date=${form.date}`, { signal: controller.signal })
      .then((d) => setTimes({ date: form.date, slots: d.slots, failed: false }))
      .catch(() => {
        if (!controller.signal.aborted) setTimes({ date: form.date, slots: null, failed: true });
      });
    return () => controller.abort();
  }, [form.date, reload]);

  // A chosen time only counts while it still fits the party
  const time = slots?.some((s) => s.time === form.time && s.seatsLeft >= guests) ? form.time : '';

  useEffect(() => { if (booking) successRef.current?.focus(); }, [booking]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!form.date) found.date = 'Please choose a date.';
    if (!time) found.time = 'Please choose a time.';
    if (!form.name.trim()) found.name = 'Please enter your name.';
    if (!isEmail(form.email.trim())) found.email = 'Please enter a valid email address.';
    if (!/^\+?[\d\s()-]{7,}$/.test(form.phone.trim())) found.phone = 'Please enter a valid phone number.';
    setErrors(found);
    setFormError('');
    if (Object.keys(found).length) { focusFirstError(formRef.current); return; }

    setSaving(true);
    try {
      setBooking(await api('/reservations', { method: 'POST', body: { ...form, time, guests } }));
    } catch (err) {
      if (err.errors) {
        setErrors(err.errors);
        if (err.errors.time) setReload((n) => n + 1);
        focusFirstError(formRef.current);
      } else {
        setFormError(`${err.message} You can also call us on +977 01-5522334.`);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setBooking(null);
    setForm(emptyForm());
    setReload((n) => n + 1);
  };

  return (
    <>
      <PageHero
        label="RESERVATION"
        heading="Book a Table"
        breadcrumb={[{ label: 'Reservation', to: null }]}
      />

      <section className="bg-[#121212] py-20 lg:py-28" aria-label="Table reservation section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Left Column: Reservation Form */}
            <motion.div
              variants={fadeUp(0)}
              initial="hidden"
              whileInView="visible"
              viewport={viewport}
              className="lg:col-span-7 bg-[#181818] border border-[#2A2A2A] p-5 sm:p-10 shadow-2xl relative"
            >
              <div className="mb-8">
                <p className="inline-flex items-center gap-2 font-playfair italic text-[#C5A880] text-xs tracking-[0.2em] uppercase mb-2">
                  <span className="w-5 h-px bg-[#C5A880]" aria-hidden="true" />
                  RESERVE YOUR TABLE
                </p>
                <h2 className="font-playfair font-bold text-[#F5F1E8] text-2xl sm:text-3xl">
                  Make Your Reservation
                </h2>
                <p className="font-jakarta text-[#A5A5A5] text-xs sm:text-sm mt-2">
                  Join us for handcrafted coffee, freshly baked artisanal pastries, and unforgettable culinary moments.
                </p>
              </div>

              <AnimatePresence mode="wait">
                {booking ? (
                  <motion.div
                    key="success-box"
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="p-6 sm:p-8 bg-secondary-dark border border-coffee-gold/50"
                  >
                    <CheckCircle2 size={36} className="text-coffee-gold mb-4" aria-hidden="true" />
                    <h3 ref={successRef} tabIndex={-1} className="font-playfair font-bold text-off-white text-2xl mb-2 focus:outline-none">
                      Thanks, {booking.name}. We have your request.
                    </h3>
                    <p className="font-jakarta text-muted-text text-sm leading-relaxed mb-6">
                      Your seats are held. Our team will confirm by phone or email. Please keep your reference handy if you need to change anything.
                    </p>
                    <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-y border-[#3A3A3A] py-5 mb-6 font-jakarta">
                      {[
                        ['Reference', booking.reference],
                        ['Guests', booking.guests],
                        ['Date', formatDate(booking.date)],
                        ['Time', formatTime(booking.time)],
                      ].map(([term, value]) => (
                        <div key={term}>
                          <dt className="text-muted-text text-xs mb-1">{term}</dt>
                          <dd className="text-off-white font-semibold text-base">{value}</dd>
                        </div>
                      ))}
                    </dl>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="px-8 py-3.5 bg-coffee-gold text-matte-black font-jakarta font-bold text-xs tracking-[0.15em] uppercase hover:bg-warm-amber transition-colors"
                    >
                      Book another table
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="reservation-form"
                    ref={formRef}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={handleSubmit}
                    noValidate
                    aria-label="Table reservation"
                    className="space-y-6"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <Field as="select" id="res-guests" name="guests" label="Guests" value={form.guests} onChange={handleChange} error={errors.guests}
                        hint={`More than ${MAX_GUESTS}? Please call us.`}>
                        {Array.from({ length: MAX_GUESTS }, (_, i) => (
                          <option key={i + 1} value={i + 1}>{i + 1} {i ? 'guests' : 'guest'}</option>
                        ))}
                      </Field>
                      <Field id="res-date" name="date" type="date" label="Date" min={today} max={addDays(today, MAX_DAYS_AHEAD)}
                        value={form.date} onChange={handleChange} error={errors.date} />
                    </div>

                    <div className="flex flex-wrap gap-2" role="group" aria-label="Quick dates">
                      {nextDays(today).map((d) => (
                        <button key={d} type="button" aria-pressed={form.date === d}
                          onClick={() => handleChange({ target: { name: 'date', value: d } })}
                          className={`px-4 min-h-11 border font-jakarta text-sm transition-colors ${form.date === d
                            ? 'border-coffee-gold text-coffee-gold bg-coffee-gold/10' : 'border-[#3A3A3A] text-off-white hover:border-coffee-gold'}`}>
                          {dayName(d, today)}
                        </button>
                      ))}
                    </div>

                    {form.date && (
                      <TimePicker slots={slots} guests={guests} value={time} onChange={handleChange} error={errors.time}
                        failed={current && times.failed}
                        onRetry={() => { setTimes({ date: null, slots: null, failed: false }); setReload((n) => n + 1); }} />
                    )}

                    <Field id="res-name" name="name" label="Full name" autoComplete="name" value={form.name} onChange={handleChange} error={errors.name} />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <Field id="res-email" name="email" type="email" label="Email" autoComplete="email" value={form.email} onChange={handleChange} error={errors.email} />
                      <Field id="res-phone" name="phone" type="tel" label="Phone" autoComplete="tel" placeholder="+977 98XXXXXXXX" value={form.phone} onChange={handleChange} error={errors.phone} />
                    </div>
                    <Field as="textarea" id="res-message" name="message" label="Special requests" optional rows={3} maxLength={1000}
                      placeholder="Window seat, birthday, dietary needs…" value={form.message} onChange={handleChange} error={errors.message} />

                    <p role="status" className="font-jakarta text-off-white text-sm border-l-2 border-coffee-gold pl-4">
                      {time ? `Table for ${guests}, ${formatDate(form.date)} at ${formatTime(time)}` : 'Choose a time to see your booking summary.'}
                    </p>

                    {formError && <p role="alert" className="border border-red-400/60 bg-red-950/30 text-red-300 font-jakarta text-sm p-4">{formError}</p>}

                    <button
                      type="submit"
                      disabled={saving}
                      className="w-full sm:w-auto px-10 py-4 bg-coffee-gold text-matte-black font-jakarta font-bold text-xs tracking-[0.15em] uppercase transition-colors duration-300 hover:bg-warm-amber disabled:opacity-60"
                    >
                      {saving ? 'Booking…' : 'Book table'}
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Right Column: Working Hours & Location Details */}
            <motion.div
              variants={fadeUp(0.1)}
              initial="hidden"
              whileInView="visible"
              viewport={viewport}
              className="lg:col-span-5 space-y-6"
            >
              {/* Working Hours Card */}
              <div className="bg-[#181818] border border-[#2A2A2A] p-7 sm:p-8">
                <div className="flex items-center gap-2 text-[#C5A880] mb-3">
                  <Clock size={16} aria-hidden="true" />
                  <span className="font-playfair italic text-xs tracking-widest uppercase">SCHEDULE</span>
                </div>
                <h3 className="font-playfair font-bold text-[#F5F1E8] text-xl mb-6 pb-3 border-b border-[#2A2A2A]">
                  Working Hours
                </h3>
                <ul className="space-y-4">
                  {workingHours.map((wh) => (
                    <li key={wh.days} className="flex flex-col gap-1">
                      <span className="font-jakarta font-semibold text-[#F5F1E8] text-xs uppercase tracking-wider">
                        {wh.days}
                      </span>
                      <span className="font-jakarta font-light text-[#A5A5A5] text-sm">
                        {wh.time}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Contact & Location Card */}
              <div className="bg-[#181818] border border-[#2A2A2A] p-7 sm:p-8">
                <div className="flex items-center gap-2 text-[#C5A880] mb-3">
                  <MapPin size={16} aria-hidden="true" />
                  <span className="font-playfair italic text-xs tracking-widest uppercase">LOCATION</span>
                </div>
                <h3 className="font-playfair font-bold text-[#F5F1E8] text-xl mb-6 pb-3 border-b border-[#2A2A2A]">
                  Contact Us
                </h3>
                <ul className="space-y-4">
                  <li className="flex gap-3">
                    <MapPin size={16} className="text-[#C5A880] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-jakarta text-[#F5F1E8] text-xs font-semibold uppercase">Location</p>
                      <p className="font-jakarta text-[#A5A5A5] text-sm font-light mt-0.5">
                        KRISHNAMANDIR PATAN, KATHMANDU
                      </p>
                    </div>
                  </li>
                  <li className="flex gap-3">
                    <Mail size={16} className="text-[#C5A880] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-jakarta text-[#F5F1E8] text-xs font-semibold uppercase">Email Address</p>
                      <a href="mailto:hello@lcoffee.com" className="font-jakarta text-[#A5A5A5] hover:text-[#C5A880] text-sm font-light mt-0.5 transition-colors">
                        hello@lcoffee.com
                      </a>
                    </div>
                  </li>
                  <li className="flex gap-3">
                    <Phone size={16} className="text-[#C5A880] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-jakarta text-[#F5F1E8] text-xs font-semibold uppercase">Phone Number</p>
                      <a href="tel:+97715522334" className="font-jakarta text-[#A5A5A5] hover:text-[#C5A880] text-sm font-light mt-0.5 transition-colors">
                        +977 01-5522334
                      </a>
                    </div>
                  </li>
                </ul>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
};

export default ReservationPage;
