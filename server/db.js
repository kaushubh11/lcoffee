import mongoose from 'mongoose';
import './models.js';
import { seedOnce } from './seed.js';

// Connects, builds the indexes and copies the starter content in on first use.
export async function connectDb(uri, options) {
  await mongoose.connect(uri, options);
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
  if (await seedOnce()) console.log('Starter content copied into MongoDB.');
}
