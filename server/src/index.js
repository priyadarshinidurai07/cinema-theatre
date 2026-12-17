import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import { UPLOADS_DIR } from './middleware/upload.js';
import authRoutes from './routes/auth.js';
import moviesRoutes from './routes/movies.js';
import showtimesRoutes from './routes/showtimes.js';
import bookingsRoutes from './routes/bookings.js';
import adminRoutes from './routes/admin.js';

dotenv.config();

export function createApp() {
  const app = express();

  const clientOrigin = process.env.CLIENT_URL || 'http://localhost:5173';
  app.use(
    cors({
      origin: clientOrigin,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(cookieParser());
  app.use('/uploads', express.static(UPLOADS_DIR));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'CineMax API' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/movies', moviesRoutes);
  app.use('/api/showtimes', showtimesRoutes);
  app.use('/api/bookings', bookingsRoutes);
  app.use('/api/admin', adminRoutes);

  app.use((err, _req, res, _next) => {
    console.error('Server error:', err);
    if (err.name === 'MulterError' || err.message?.includes('Only JPG')) {
      return res.status(400).json({ error: err.message });
    }
    res.status(err.status || 500).json({
      error: err.message || 'Internal server error',
    });
  });

  return app;
}

const PORT = Number(process.env.PORT) || 5000;

if (process.env.NODE_ENV !== 'test') {
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`CineMax API server running at http://localhost:${PORT}`);
  });
}

