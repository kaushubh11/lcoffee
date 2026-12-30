// Runs a real MongoDB server for development, with data kept in .data/mongodb.
// Skipped when MONGODB_URI is set or something already answers on port 27017.
import { mkdirSync } from 'node:fs';
import { connect } from 'node:net';
import { fileURLToPath } from 'node:url';

const PORT = 27017;
const inUse = () => new Promise((resolve) => {
  const socket = connect(PORT, '127.0.0.1');
  socket.once('connect', () => { socket.destroy(); resolve(true); });
  socket.once('error', () => resolve(false));
});

if (process.env.MONGODB_URI) {
  console.log('Using MONGODB_URI from .env, so no local database is needed.');
} else if (await inUse()) {
  console.log(`Using the MongoDB already running on port ${PORT}.`);
} else {
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  const dbPath = fileURLToPath(new URL('../.data/mongodb', import.meta.url));
  mkdirSync(dbPath, { recursive: true });
  console.log('Starting local MongoDB (the first run downloads it)...');
  const server = await MongoMemoryServer.create({ instance: { port: PORT, dbPath, storageEngine: 'wiredTiger' } });
  console.log(`Local MongoDB ready: mongodb://127.0.0.1:${PORT}/lcoffee`);
  const stop = async () => { await server.stop({ doCleanup: false }); process.exit(0); };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}
