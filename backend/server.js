import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import authRoutes from './routes/auth.js';
import turfRoutes from './routes/turfs.js';
import userRoutes from './routes/user.js';
import ownerRoutes from './routes/owner.js';
import adminRoutes from './routes/admin.js';
import { ensureAdmin, seedDemo, seedMore, seedCatalog } from './seed.js';

const app = express();
app.set('trust proxy', 1);
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/turfs', turfRoutes);
app.use('/api/user', userRoutes);
app.use('/api/owner', ownerRoutes);
app.use('/api/admin', adminRoutes);

app.use('/api', (req, res) => res.status(404).json({ message: 'Not found' }));

// In production the same server hands out the built React app
const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../frontend/dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist, { maxAge: '1h', index: false }));
  app.get('/{*page}', (req, res) => res.sendFile(path.join(dist, 'index.html')));
}
app.use((req, res) => res.status(404).json({ message: 'Not found' }));
// Express 5 forwards rejected promises here
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: Object.values(err.errors).map((e) => e.message).join(', ') });
  }
  if (err.name === 'CastError') return res.status(404).json({ message: 'Not found' });
  console.error(err);
  res.status(500).json({ message: 'Something went wrong on the server' });
});

async function start() {
  if (process.env.NODE_ENV === 'production') {
    for (const key of ['MONGO_URI', 'JWT_SECRET', 'ADMIN_PASSWORD']) {
      if (!process.env[key]) throw new Error(`${key} must be set in production`);
    }
    if (process.env.ADMIN_PASSWORD === 'admin123') throw new Error('Choose a stronger ADMIN_PASSWORD for production');
  }
  let uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/turf_booking';
  if (process.env.USE_MEMORY_DB === '1') {
    const { MongoMemoryReplSet } = await import('mongodb-memory-server');
    const mem = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
    uri = mem.getUri('turf_booking');
    console.log('Using an in-memory MongoDB (data is lost on restart)');
  }
  await mongoose.connect(uri);
  await Promise.all(mongoose.modelNames().map((m) => mongoose.model(m).syncIndexes()));
  await ensureAdmin();
  // listen first, so hosts that wait for the port (like Render) see the app as up
  // while demo data loads on a fresh database
  const port = process.env.PORT || 5050;
  app.listen(port, () => console.log(`API running on http://localhost:${port}`));
  if (process.env.SEED_DEMO === '1') {
    await seedDemo();
    await seedMore();
    await seedCatalog();
  }
}

start().catch((err) => {
  console.error('Could not start the server:', err.message);
  process.exit(1);
});
