import React, { useState } from 'react';
import { Mail, Phone } from 'lucide-react';
import { api } from '../../lib/api';
import { inputClass } from '../../components/common/Field';
import { formatDate, formatTime } from '../../../shared/booking';
import { Badge, Button, Empty, Header, Notice, Pager } from './ui';
import { useLoad } from './useLoad';

const STATUS = { pending: 'Pending', confirmed: 'Confirmed', completed: 'Completed', cancelled: 'Cancelled' };
const ACTIONS = {
  pending: [['confirmed', 'Confirm', 'primary'], ['cancelled', 'Cancel', 'danger']],
  confirmed: [['completed', 'Mark completed', 'ghost'], ['cancelled', 'Cancel', 'danger']],
  completed: [['confirmed', 'Undo', 'ghost']],
  cancelled: [['pending', 'Restore', 'ghost']],
};

const Reservations = ({ onUnauthorized, onChange }) => {
  const [filter, setFilter] = useState({ view: 'upcoming', status: '', date: '', page: 1 });
  const [busy, setBusy] = useState(null);
  const [actionError, setActionError] = useState('');
  const { data, error, loading, reload } = useLoad(`/admin/reservations?${new URLSearchParams(filter)}`, onUnauthorized);
  const set = (patch) => setFilter((f) => ({ ...f, page: 1, ...patch }));

  const update = async (id, status) => {
    setBusy(id);
    setActionError('');
    try {
      await api(`/admin/reservations/${id}`, { method: 'PATCH', body: { status } });
      onChange();
    } catch (err) {
      if (err.status === 401) onUnauthorized();
      else setActionError(err.message);
    } finally {
      setBusy(null);
      reload();
    }
  };

  // Group the page of results under one heading per day
  const days = Object.entries(Object.groupBy(data?.items ?? [], (r) => r.date));

  return (
    <>
      <Header title="Reservations" detail={data && `${data.total} ${data.total === 1 ? 'booking' : 'bookings'}`}>
        <select aria-label="Period" value={filter.view} onChange={(e) => set({ view: e.target.value, date: '' })} className={`${inputClass()} !w-auto !py-2`}>
          <option value="upcoming">Upcoming</option>
          <option value="past">Past</option>
        </select>
        <select aria-label="Status" value={filter.status} onChange={(e) => set({ status: e.target.value })} className={`${inputClass()} !w-auto !py-2`}>
          <option value="">Any status</option>
          {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <input type="date" aria-label="Date" value={filter.date} onChange={(e) => set({ date: e.target.value })} className={`${inputClass()} !w-auto !py-2`} />
        {filter.date && <Button onClick={() => set({ date: '' })}>Clear date</Button>}
      </Header>
      {error && <Notice onRetry={reload}>{error}</Notice>}
      {actionError && <Notice>{actionError}</Notice>}
      {loading && <p role="status" className="text-muted-text text-sm">Loading…</p>}
      {data && !data.items.length && <Empty>No bookings match. New ones from the website appear here.</Empty>}
      {days.map(([date, items]) => (
        <section key={date} className="mb-8" aria-label={formatDate(date)}>
          <h2 className="font-jakarta font-semibold text-coffee-gold text-sm mb-3">
            {formatDate(date)}
          </h2>
          <ul className="border border-border-dark divide-y divide-border-dark bg-charcoal">
            {items.map((r) => (
              <li key={r.id} className="grid gap-x-6 gap-y-3 p-4 sm:p-5 md:grid-cols-[6rem_1fr_auto] md:items-center">
                <div className="flex md:block items-baseline gap-3">
                  <p className="font-semibold text-off-white tabular-nums">{formatTime(r.time)}</p>
                  <p className="text-muted-text text-sm">{r.guests} {r.guests === 1 ? 'guest' : 'guests'}</p>
                </div>
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-semibold text-off-white break-words">{r.name}</span>
                    <Badge tone={r.status}>{STATUS[r.status]}</Badge>
                    <span className="text-muted-text text-xs">{r.reference}</span>
                  </p>
                  <p className="flex flex-wrap gap-x-5 gap-y-1 mt-1.5 text-sm text-muted-text">
                    <a href={`tel:${r.phone.replace(/[^\d+]/g, '')}`} className="inline-flex items-center gap-1.5 hover:text-coffee-gold"><Phone size={13} aria-hidden="true" />{r.phone}</a>
                    <a href={`mailto:${r.email}`} className="inline-flex items-center gap-1.5 hover:text-coffee-gold break-all"><Mail size={13} aria-hidden="true" />{r.email}</a>
                  </p>
                  {r.message && <p className="text-off-white/80 text-sm mt-2 whitespace-pre-line break-words">“{r.message}”</p>}
                </div>
                <div className="flex flex-wrap gap-2">
                  {ACTIONS[r.status].map(([status, label, variant]) => (
                    <Button key={status} variant={variant} disabled={busy === r.id} aria-label={`${label}: ${r.name}, ${formatTime(r.time)}`} onClick={() => update(r.id, status)}>{label}</Button>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {data && <Pager page={data.page} pages={data.pages} onPage={(page) => set({ page })} />}
    </>
  );
};

export default Reservations;
