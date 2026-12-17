import express from 'express';
import { prisma } from '../lib/prisma.js';
import {
  movieSchema,
  screenSchema,
  showtimeSchema,
  adminUserUpdateSchema,
} from '../lib/validators.js';
import {
  CLEANING_BUFFER_MINUTES,
  roundCurrency,
  serializeBooking,
  serializeMovie,
  serializeScreen,
} from '../lib/helpers.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { uploadPoster } from '../middleware/upload.js';

const router = express.Router();

router.use(requireAuth, requireAdmin);

// Dashboard analytics
router.get('/dashboard', async (_req, res, next) => {
  try {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    const [confirmedBookings, todayShowtimes, upcomingShowtimes, moviesCount, usersCount] =
      await Promise.all([
        prisma.booking.findMany({
          where: { status: 'CONFIRMED' },
          include: {
            showtime: {
              include: { movie: true, screen: true },
            },
          },
        }),
        prisma.showtime.findMany({
          where: {
            startTime: { gte: startOfToday, lte: endOfToday },
          },
          include: { screen: true },
        }),
        prisma.showtime.findMany({
          where: { startTime: { gte: startOfToday } },
          include: { screen: true },
        }),
        prisma.movie.count(),
        prisma.user.count(),
      ]);

    const todayBookings = confirmedBookings.filter(
      (b) => b.createdAt >= startOfToday && b.createdAt <= endOfToday
    );

    const totalBookingsToday = todayBookings.length;
    const revenueToday = roundCurrency(todayBookings.reduce((sum, b) => sum + b.totalAmount, 0));
    const totalRevenue = roundCurrency(confirmedBookings.reduce((sum, b) => sum + b.totalAmount, 0));
    const ticketsSold = confirmedBookings.reduce((sum, b) => sum + b.ticketCount, 0);
    const ticketsSoldToday = todayBookings.reduce((sum, b) => sum + b.ticketCount, 0);

    // Occupancy rate across upcoming & today showtimes
    const showtimeIds = upcomingShowtimes.map((s) => s.id);
    const bookedSeatsCount =
      showtimeIds.length > 0
        ? await prisma.bookedSeat.count({ where: { showtimeId: { in: showtimeIds } } })
        : 0;
    const totalCapacity = upcomingShowtimes.reduce(
      (sum, s) => sum + s.screen.rows * s.screen.cols,
      0
    );
    const occupancyRate =
      totalCapacity > 0 ? Math.round((bookedSeatsCount / totalCapacity) * 1000) / 10 : 0;

    // 7-day revenue & bookings chart
    const dailyMap = new Map();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      dailyMap.set(key, { date: key, label, revenue: 0, bookings: 0, tickets: 0 });
    }

    for (const b of confirmedBookings) {
      const key = b.createdAt.toISOString().slice(0, 10);
      if (dailyMap.has(key)) {
        const entry = dailyMap.get(key);
        entry.revenue = roundCurrency(entry.revenue + b.totalAmount);
        entry.bookings += 1;
        entry.tickets += b.ticketCount;
      }
    }

    // Top movies by revenue & tickets
    const movieStatsMap = new Map();
    for (const b of confirmedBookings) {
      const movie = b.showtime?.movie;
      if (!movie) continue;
      if (!movieStatsMap.has(movie.id)) {
        movieStatsMap.set(movie.id, {
          id: movie.id,
          title: movie.title,
          revenue: 0,
          tickets: 0,
          bookings: 0,
        });
      }
      const stat = movieStatsMap.get(movie.id);
      stat.revenue = roundCurrency(stat.revenue + b.totalAmount);
      stat.tickets += b.ticketCount;
      stat.bookings += 1;
    }

    const topMovies = Array.from(movieStatsMap.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    // Screen distribution
    const screenStatsMap = new Map();
    for (const b of confirmedBookings) {
      const screen = b.showtime?.screen;
      if (!screen) continue;
      if (!screenStatsMap.has(screen.id)) {
        screenStatsMap.set(screen.id, {
          name: screen.name,
          tickets: 0,
          revenue: 0,
        });
      }
      const st = screenStatsMap.get(screen.id);
      st.tickets += b.ticketCount;
      st.revenue = roundCurrency(st.revenue + b.totalAmount);
    }

    res.json({
      kpis: {
        totalBookingsToday,
        totalConfirmedBookings: confirmedBookings.length,
        revenueToday,
        totalRevenue,
        ticketsSold,
        ticketsSoldToday,
        occupancyRate,
        todayShowtimesCount: todayShowtimes.length,
        moviesCount,
        usersCount,
      },
      revenueSeries: Array.from(dailyMap.values()),
      topMovies,
      screenDistribution: Array.from(screenStatsMap.values()),
    });
  } catch (err) {
    next(err);
  }
});

// Poster upload
router.post('/upload', uploadPoster.single('poster'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No image file provided' });
  }
  res.status(201).json({ url: `/uploads/${req.file.filename}` });
});

// Movies CRUD
router.get('/movies', async (_req, res, next) => {
  try {
    const movies = await prisma.movie.findMany({ orderBy: { createdAt: 'desc' } });
    res.json({ movies: movies.map(serializeMovie) });
  } catch (err) {
    next(err);
  }
});

router.post('/movies', async (req, res, next) => {
  try {
    const parsed = movieSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Validation failed',
        issues: parsed.error.issues,
      });
    }

    const d = parsed.data;
    const movie = await prisma.movie.create({
      data: {
        title: d.title,
        synopsis: d.synopsis,
        genres: JSON.stringify(d.genres),
        language: d.language,
        runtime: d.runtime,
        rating: d.rating,
        ageRating: d.ageRating,
        releaseDate: new Date(d.releaseDate),
        status: d.status,
        cast: JSON.stringify(d.cast),
        director: d.director,
        posterUrl: d.posterUrl,
        backdropUrl: d.backdropUrl,
        trailerUrl: d.trailerUrl,
      },
    });

    res.status(201).json({ movie: serializeMovie(movie) });
  } catch (err) {
    next(err);
  }
});

router.put('/movies/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid movie ID' });
    }

    const parsed = movieSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Validation failed',
        issues: parsed.error.issues,
      });
    }

    const d = parsed.data;
    const movie = await prisma.movie.update({
      where: { id },
      data: {
        title: d.title,
        synopsis: d.synopsis,
        genres: JSON.stringify(d.genres),
        language: d.language,
        runtime: d.runtime,
        rating: d.rating,
        ageRating: d.ageRating,
        releaseDate: new Date(d.releaseDate),
        status: d.status,
        cast: JSON.stringify(d.cast),
        director: d.director,
        posterUrl: d.posterUrl,
        backdropUrl: d.backdropUrl,
        trailerUrl: d.trailerUrl,
      },
    });

    res.json({ movie: serializeMovie(movie) });
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Movie not found' });
    }
    next(err);
  }
});

router.delete('/movies/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid movie ID' });
    }

    await prisma.movie.delete({ where: { id } });
    res.json({ message: 'Movie deleted successfully' });
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Movie not found' });
    }
    next(err);
  }
});

// Screens CRUD
router.get('/screens', async (_req, res, next) => {
  try {
    const screens = await prisma.screen.findMany({ orderBy: { id: 'asc' } });
    res.json({ screens: screens.map(serializeScreen) });
  } catch (err) {
    next(err);
  }
});

router.post('/screens', async (req, res, next) => {
  try {
    const parsed = screenSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Validation failed',
        issues: parsed.error.issues,
      });
    }

    const d = parsed.data;
    const screen = await prisma.screen.create({
      data: {
        name: d.name,
        screenType: d.screenType,
        rows: d.rows,
        cols: d.cols,
        vipRows: JSON.stringify(d.vipRows),
        basePrice: d.basePrice,
        vipPrice: d.vipPrice,
      },
    });

    res.status(201).json({ screen: serializeScreen(screen) });
  } catch (err) {
    if (err.code === 'P2002') {
      return res.status(409).json({ error: 'A screen with this name already exists' });
    }
    next(err);
  }
});

router.put('/screens/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid screen ID' });
    }

    const parsed = screenSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Validation failed',
        issues: parsed.error.issues,
      });
    }

    const d = parsed.data;
    const screen = await prisma.screen.update({
      where: { id },
      data: {
        name: d.name,
        screenType: d.screenType,
        rows: d.rows,
        cols: d.cols,
        vipRows: JSON.stringify(d.vipRows),
        basePrice: d.basePrice,
        vipPrice: d.vipPrice,
      },
    });

    res.json({ screen: serializeScreen(screen) });
  } catch (err) {
    if (err.code === 'P2002') {
      return res.status(409).json({ error: 'A screen with this name already exists' });
    }
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Screen not found' });
    }
    next(err);
  }
});

router.delete('/screens/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid screen ID' });
    }

    await prisma.screen.delete({ where: { id } });
    res.json({ message: 'Screen deleted successfully' });
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Screen not found' });
    }
    next(err);
  }
});

// Showtimes management with overlap conflict detection
router.get('/showtimes', async (_req, res, next) => {
  try {
    const showtimes = await prisma.showtime.findMany({
      orderBy: { startTime: 'desc' },
      include: { movie: true, screen: true },
    });

    const ids = showtimes.map((s) => s.id);
    const bookedCounts =
      ids.length > 0
        ? await prisma.bookedSeat.groupBy({
            by: ['showtimeId'],
            where: { showtimeId: { in: ids } },
            _count: { seatLabel: true },
          })
        : [];
    const countMap = new Map(bookedCounts.map((c) => [c.showtimeId, c._count.seatLabel]));

    res.json({
      showtimes: showtimes.map((st) => ({
        ...st,
        movie: serializeMovie(st.movie),
        screen: serializeScreen(st.screen),
        bookedSeatsCount: countMap.get(st.id) || 0,
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/showtimes', async (req, res, next) => {
  try {
    const parsed = showtimeSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Validation failed',
        issues: parsed.error.issues,
      });
    }

    const { movieId, screenId, startTime, basePrice, vipPrice } = parsed.data;
    const [movie, screen] = await Promise.all([
      prisma.movie.findUnique({ where: { id: movieId } }),
      prisma.screen.findUnique({ where: { id: screenId } }),
    ]);

    if (!movie) return res.status(404).json({ error: 'Selected movie does not exist' });
    if (!screen) return res.status(404).json({ error: 'Selected screen does not exist' });

    const start = new Date(startTime);
    const end = new Date(start.getTime() + (movie.runtime + CLEANING_BUFFER_MINUTES) * 60000);

    // Overlap check on the same screen: existing.startTime < new.endTime && existing.endTime > new.startTime
    const conflict = await prisma.showtime.findFirst({
      where: {
        screenId,
        startTime: { lt: end },
        endTime: { gt: start },
      },
      include: { movie: true },
    });

    if (conflict) {
      const cStart = conflict.startTime.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      });
      const cEnd = conflict.endTime.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      });
      return res.status(409).json({
        error: `Schedule conflict on ${screen.name}: overlaps with "${conflict.movie.title}" (${cStart} – ${cEnd} incl. 15m cleaning buffer).`,
        conflict: {
          id: conflict.id,
          movieTitle: conflict.movie.title,
          startTime: conflict.startTime,
          endTime: conflict.endTime,
        },
      });
    }

    const showtime = await prisma.showtime.create({
      data: {
        movieId,
        screenId,
        startTime: start,
        endTime: end,
        basePrice: basePrice ?? screen.basePrice,
        vipPrice: vipPrice ?? screen.vipPrice,
      },
      include: { movie: true, screen: true },
    });

    res.status(201).json({
      showtime: {
        ...showtime,
        movie: serializeMovie(showtime.movie),
        screen: serializeScreen(showtime.screen),
        bookedSeatsCount: 0,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/showtimes/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid showtime ID' });
    }

    await prisma.showtime.delete({ where: { id } });
    res.json({ message: 'Showtime deleted successfully' });
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Showtime not found' });
    }
    next(err);
  }
});

// Bookings management (search, filter, pagination, cancel)
router.get('/bookings', async (req, res, next) => {
  try {
    const search = String(req.query.search || '').trim().toLowerCase();
    const status = String(req.query.status || 'ALL').toUpperCase();
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));

    const where = {};
    if (status === 'CONFIRMED' || status === 'CANCELLED') {
      where.status = status;
    }

    const allMatches = await prisma.booking.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, email: true } },
        showtime: { include: { movie: true, screen: true } },
      },
    });

    const filtered = search
      ? allMatches.filter((b) => {
          const hay = `${b.bookingRef} ${b.user?.name || ''} ${b.user?.email || ''} ${b.showtime?.movie?.title || ''}`.toLowerCase();
          return hay.includes(search);
        })
      : allMatches;

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const paged = filtered.slice((safePage - 1) * limit, safePage * limit);

    res.json({
      bookings: paged.map(serializeBooking),
      pagination: {
        total,
        page: safePage,
        limit,
        totalPages,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/bookings/:id/cancel', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid booking ID' });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({ where: { id } });
      if (!booking) {
        const err = new Error('Booking not found');
        err.status = 404;
        throw err;
      }
      if (booking.status === 'CANCELLED') {
        const err = new Error('Booking is already cancelled');
        err.status = 400;
        throw err;
      }

      await tx.bookedSeat.deleteMany({ where: { bookingId: id } });

      return tx.booking.update({
        where: { id },
        data: { status: 'CANCELLED' },
        include: {
          user: { select: { id: true, name: true, email: true } },
          showtime: { include: { movie: true, screen: true } },
        },
      });
    });

    res.json({ booking: serializeBooking(updated) });
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ error: err.message });
    }
    next(err);
  }
});

// Users management
router.get('/users', async (_req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        _count: { select: { bookings: true } },
      },
    });

    res.json({ users });
  } catch (err) {
    next(err);
  }
});

router.patch('/users/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }

    const parsed = adminUserUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Validation failed',
      });
    }

    if (id === req.user.id) {
      if (parsed.data.isActive === false) {
        return res.status(400).json({ error: 'You cannot deactivate your own admin account' });
      }
      if (parsed.data.role && parsed.data.role !== 'ADMIN') {
        return res.status(400).json({ error: 'You cannot demote your own admin role' });
      }
    }

    const user = await prisma.user.update({
      where: { id },
      data: parsed.data,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        _count: { select: { bookings: true } },
      },
    });

    res.json({ user });
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'User not found' });
    }
    next(err);
  }
});

export default router;

