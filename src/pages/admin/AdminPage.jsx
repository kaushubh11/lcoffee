import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarDays, Coffee, HelpCircle, Image, LogOut, Mail, Newspaper, Quote } from 'lucide-react';
import { api } from '../../lib/api';
import Field from '../../components/common/Field';
import { Button } from './ui';
import Reservations from './Reservations';
import Messages from './Messages';
import Content from './Content';

const TABS = [
  { key: 'reservations', label: 'Reservations', icon: CalendarDays, count: 'pending' },
  { key: 'messages', label: 'Messages', icon: Mail, count: 'unread' },
  { key: 'menu', label: 'Menu', icon: Coffee },
  { key: 'posts', label: 'Blog', icon: Newspaper },
  { key: 'gallery', label: 'Gallery', icon: Image },
  { key: 'testimonials', label: 'Reviews', icon: Quote },
  { key: 'faqs', label: 'FAQ', icon: HelpCircle },
];

const Logo = () => (
  <span className="font-playfair text-2xl font-bold text-off-white">L'<span className="text-coffee-gold">Coffee</span></span>
);

const Login = ({ onSuccess }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api('/admin/login', { method: 'POST', body: { password } });
      onSuccess();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };
  return (
    <main className="min-h-screen flex items-center justify-center bg-matte-black px-4 font-jakarta">
      <form onSubmit={submit} className="w-full max-w-sm bg-charcoal border border-border-dark p-7 sm:p-9">
        <Logo />
        <h1 className="font-playfair font-bold text-off-white text-xl mt-6 mb-6">Staff sign in</h1>
        <Field id="password" label="Password" type="password" autoComplete="current-password" autoFocus required
          value={password} onChange={(e) => setPassword(e.target.value)} error={error} />
        <Button type="submit" variant="primary" disabled={busy} className="w-full mt-6 min-h-12">{busy ? 'Signing in…' : 'Sign in'}</Button>
        <Link to="/" className="block text-center text-muted-text hover:text-coffee-gold text-sm mt-5">Back to website</Link>
      </form>
    </main>
  );
};

const AdminPage = () => {
  const [session, setSession] = useState('checking'); // checking | in | out | error
  const [overview, setOverview] = useState(null);
  const [params, setParams] = useSearchParams();
  const tab = TABS.find((t) => t.key === params.get('tab'))?.key ?? 'reservations';

  const signedOut = useCallback(() => setSession('out'), []);
  const refresh = useCallback(() => {
    api('/admin/overview')
      .then((data) => { setOverview(data); setSession('in'); })
      .catch((err) => setSession((s) => (err.status === 401 ? 'out' : s === 'in' ? s : 'error')));
  }, []);

  useEffect(() => {
    document.title = "Dashboard | L'Coffee";
    refresh();
    const timer = setInterval(() => { if (!document.hidden) refresh(); }, 60_000);
    return () => { clearInterval(timer); document.title = "L'Coffee — Premium Coffee House"; };
  }, [refresh]);

  const logout = async () => {
    try { await api('/admin/logout', { method: 'POST' }); setSession('out'); } catch { refresh(); }
  };

  if (session === 'checking') return <div className="min-h-screen bg-matte-black" />;
  if (session === 'error') {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-5 bg-matte-black font-jakarta text-center px-4">
        <p className="text-off-white" role="alert">The dashboard cannot reach the server. Check that the API and database are running.</p>
        <Button onClick={refresh}>Try again</Button>
      </main>
    );
  }
  if (session === 'out') return <Login onSuccess={refresh} />;

  return (
    <div className="min-h-screen bg-matte-black font-jakarta lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="bg-charcoal border-b lg:border-b-0 lg:border-r border-border-dark lg:sticky lg:top-0 lg:h-screen flex flex-col">
        <div className="flex items-center justify-between px-4 sm:px-6 h-16">
          <Link to="/" aria-label="L'Coffee website"><Logo /></Link>
          <button type="button" onClick={logout} className="lg:hidden inline-flex items-center gap-2 min-h-10 text-muted-text text-sm hover:text-coffee-gold"><LogOut size={16} aria-hidden="true" />Sign out</button>
        </div>
        <nav aria-label="Dashboard" className="flex lg:flex-col overflow-x-auto lg:flex-1 px-2 lg:px-3 pb-2">
          {TABS.map(({ key, label, icon: Icon, count }) => (
            <button key={key} type="button" aria-current={tab === key ? 'page' : undefined} onClick={() => setParams({ tab: key })}
              className={`shrink-0 flex items-center gap-3 min-h-11 px-3 text-sm font-medium text-left transition-colors ${tab === key ? 'bg-[#262626] text-coffee-gold' : 'text-off-white/80 hover:text-coffee-gold'}`}>
              <Icon size={17} aria-hidden="true" />{label}
              {overview?.[count] > 0 && (
                <span className="lg:ml-auto bg-coffee-gold text-matte-black font-bold text-xs px-1.5 py-0.5">
                  {overview[count]}<span className="sr-only"> {count}</span>
                </span>
              )}
            </button>
          ))}
        </nav>
        <button type="button" onClick={logout} className="hidden lg:flex items-center gap-3 px-6 h-14 border-t border-border-dark text-muted-text text-sm hover:text-coffee-gold"><LogOut size={16} aria-hidden="true" />Sign out</button>
      </aside>
      <main id="main-content" className="min-w-0 px-4 sm:px-6 lg:px-10 py-7 lg:py-9 max-w-6xl">
        {tab === 'reservations' && overview && (
          <p className="text-off-white/85 text-sm mb-5">
            Today: <strong>{overview.bookingsToday}</strong> {overview.bookingsToday === 1 ? 'booking' : 'bookings'}, <strong>{overview.guestsToday}</strong> {overview.guestsToday === 1 ? 'guest' : 'guests'}
          </p>
        )}
        {tab === 'reservations' && <Reservations onUnauthorized={signedOut} onChange={refresh} />}
        {tab === 'messages' && <Messages onUnauthorized={signedOut} onChange={refresh} />}
        {tab !== 'reservations' && tab !== 'messages' && <Content key={tab} collection={tab} onUnauthorized={signedOut} />}
      </main>
    </div>
  );
};

export default AdminPage;
