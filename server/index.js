import mongoose from 'mongoose';
import { createApp } from './app.js';
import { connectDb } from './db.js';

const production = process.env.NODE_ENV === 'production';
const uri = process.env.MONGODB_URI || (production ? '' : 'mongodb://127.0.0.1:27017/lcoffee');
const port = Number(process.env.PORT) || 5000;

if (!uri) {
  console.error('MONGODB_URI is not set. Add your MongoDB connection string to .env.');
  process.exit(1);
}

try {
  await connectDb(uri, { serverSelectionTimeoutMS: 30_000 });
} catch (err) {
  console.error('Could not connect to MongoDB:', err.message);
  process.exit(1);
}

if (!process.env.ADMIN_PASSWORD) console.warn('ADMIN_PASSWORD is not set, so /admin sign-in is off.');
createApp().listen(port, (err) => {
  if (err) { console.error(err.message); process.exit(1); }
  console.log(`API ready on http://localhost:${port} (database "${mongoose.connection.name}")`);
});
