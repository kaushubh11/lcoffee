import { createHmac, createHash, randomBytes, timingSafeEqual } from 'node:crypto';

const COOKIE = 'lc_admin';
const MAX_AGE_MS = 12 * 60 * 60 * 1000;
const fallbackSecret = randomBytes(32).toString('hex'); // sessions end on restart if SESSION_SECRET is unset

// The password is part of the key, so changing it signs everyone out.
const sign = (value) =>
  createHmac('sha256', `${process.env.SESSION_SECRET || fallbackSecret}|${process.env.ADMIN_PASSWORD}`)
    .update(value).digest('hex');

const same = (a, b) => {
  const hash = (v) => createHash('sha256').update(v).digest();
  return timingSafeEqual(hash(a), hash(b));
};

const cookieOptions = () => ({
  httpOnly: true, sameSite: 'strict', path: '/api', secure: process.env.NODE_ENV === 'production',
});

const isAdmin = (req) => {
  if (!process.env.ADMIN_PASSWORD) return false;
  const raw = (req.headers.cookie || '').split(';').map((c) => c.trim()).find((c) => c.startsWith(`${COOKIE}=`));
  const [expires, signature] = (raw?.slice(COOKIE.length + 1) || '').split('.');
  return Boolean(signature) && same(signature, sign(expires)) && Number(expires) > Date.now();
};

export const requireAdmin = (req, res, next) =>
  (isAdmin(req) ? next() : res.status(401).json({ error: 'Please sign in.' }));

export const login = (req, res) => {
  if (!process.env.ADMIN_PASSWORD) {
    return res.status(503).json({ error: 'Admin sign-in is off. Set ADMIN_PASSWORD in the .env file.' });
  }
  const { password } = req.body ?? {};
  if (typeof password !== 'string' || !same(password, process.env.ADMIN_PASSWORD)) {
    return res.status(401).json({ error: 'Incorrect password.' });
  }
  const expires = String(Date.now() + MAX_AGE_MS);
  res.cookie(COOKIE, `${expires}.${sign(expires)}`, { ...cookieOptions(), maxAge: MAX_AGE_MS });
  return res.json({ ok: true });
};

export const logout = (_req, res) => {
  res.clearCookie(COOKIE, cookieOptions());
  res.json({ ok: true });
};
