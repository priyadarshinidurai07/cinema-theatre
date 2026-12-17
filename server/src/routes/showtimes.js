import express from 'express';
import { prisma } from '../lib/prisma.js';
import { serializeMovie, serializeScreen } from '../lib/helpers.js';

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const { date, movieId, screenId } = req.query;

    const where = {};
    if (movieId) {
      where.movieId = Number(movieId);
    }
    if (screenId) {
      where.screenId = Number(screenId);
    }

    if (date) {
      const startOfDay = new Date(`${date}T00:00:00`);
      const endOfDay = new Date(`${date}T23:59:59.999`);
      if (Number.isNaN(startOfDay.getTime())) {
        return res.status(400).json({ error: 'Invalid date format. Use YYYY-MM-DD.' });
      }
      where.startTime = {
        gte: startOfDay,
        lte: endOfDay,
      };
    } else {
      where.startTime = {
        gte: new Date(),
      };
    }

    const showtimes = await prisma.showtime.findMany({
      where,
      orderBy: { startTime: 'asc' },
      include: {
        movie: true,
        screen: true,
      },
    });

    const showtimeIds = showtimes.map((s) => s.id);
    const bookedCounts =
      showtimeIds.length > 0
        ? await prisma.bookedSeat.groupBy({
            by: ['showtimeId'],
            where: { showtimeId: { in: showtimeIds } },
            _count: { seatLabel: true },
          })
        : [];

    const countMap = new Map(bookedCounts.map((c) => [c.showtimeId, c._count.seatLabel]));

    const formatted = showtimes.map((st) => {
      const totalSeats = st.screen.rows * st.screen.cols;
      const bookedSeatsCount = countMap.get(st.id) || 0;
      return {
        ...st,
        movie: serializeMovie(st.movie),
        screen: serializeScreen(st.screen),
        bookedSeatsCount,
        availableSeatsCount: Math.max(0, totalSeats - bookedSeatsCount),
        totalSeats,
      };
    });

    res.json({ showtimes: formatted });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid showtime ID' });
    }

    const showtime = await prisma.showtime.findUnique({
      where: { id },
      include: {
        movie: true,
        screen: true,
      },
    });

    if (!showtime) {
      return res.status(404).json({ error: 'Showtime not found' });
    }

    const bookedSeatRows = await prisma.bookedSeat.findMany({
      where: { showtimeId: id },
      select: { seatLabel: true },
    });

    res.json({
      showtime: {
        ...showtime,
        movie: serializeMovie(showtime.movie),
        screen: serializeScreen(showtime.screen),
        bookedSeats: bookedSeatRows.map((s) => s.seatLabel),
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;

