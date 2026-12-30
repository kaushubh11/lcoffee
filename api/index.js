// Vercel entry point: the same Express API as server/index.js, run on demand.
// vercel.json sends every /api/... request here.
import mongoose from 'mongoose';
import { createApp } from '../server/app.js';
import { connectDb } from '../server/db.js';

process.env.TRUST_PROXY ??= '1'; // Vercel sits in front and reports the visitor's address
const app = createApp();
let ready; // shared by every request this instance handles

export default async function handler(req, res) {
  const uri = process.env.MONGODB_URI;
  try {
    if (!uri) throw new Error('MONGODB_URI is not set in the Vercel project settings.');
    ready ??= connectDb(uri, { serverSelectionTimeoutMS: 8000, maxPoolSize: 5 });
    await ready;
  } catch (err) {
    ready = undefined; // let the next request try again
    await mongoose.disconnect().catch(() => {});
    console.error('Database unavailable:', err.message);
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'This service is not available right now. Please try again later.' }));
    return;
  }
  app(req, res);
}
