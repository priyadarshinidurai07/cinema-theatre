import express from 'express';
import { prisma } from '../lib/prisma.js';
import { serializeMovie } from '../lib/helpers.js';

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const {
      search = '',
      genre = '',
      language = '',
      status = '',
      sort = 'releaseDate_desc',
    } = req.query;

    const allMovies = await prisma.movie.findMany();
    const serialized = allMovies.map(serializeMovie);

    const availableGenres = Array.from(
      new Set(serialized.flatMap((m) => m.genres))
    ).sort();
    const availableLanguages = Array.from(
      new Set(serialized.map((m) => m.language))
    ).sort();

    const q = String(search).trim().toLowerCase();
    const genreFilter = String(genre).trim().toLowerCase();
    const langFilter = String(language).trim().toLowerCase();
    const statusFilter = String(status).trim().toUpperCase();

    let filtered = serialized.filter((movie) => {
      if (q) {
        const hay = `${movie.title} ${movie.director} ${movie.cast.join(' ')} ${movie.genres.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (genreFilter && genreFilter !== 'all') {
        const hasGenre = movie.genres.some((g) => g.toLowerCase() === genreFilter);
        if (!hasGenre) return false;
      }
      if (langFilter && langFilter !== 'all') {
        if (movie.language.toLowerCase() !== langFilter) return false;
      }
      if (statusFilter && statusFilter !== 'ALL') {
        if (movie.status !== statusFilter) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      switch (sort) {
        case 'rating_desc':
          return b.rating - a.rating;
        case 'rating_asc':
          return a.rating - b.rating;
        case 'releaseDate_asc':
          return new Date(a.releaseDate) - new Date(b.releaseDate);
        case 'releaseDate_desc':
        default:
          return new Date(b.releaseDate) - new Date(a.releaseDate);
      }
    });

    res.json({
      movies: filtered,
      filters: {
        genres: availableGenres,
        languages: availableLanguages,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid movie ID' });
    }

    const movie = await prisma.movie.findUnique({
      where: { id },
      include: {
        showtimes: {
          where: { startTime: { gte: new Date() } },
          orderBy: { startTime: 'asc' },
          include: { screen: true },
        },
      },
    });

    if (!movie) {
      return res.status(404).json({ error: 'Movie not found' });
    }

    res.json({ movie: serializeMovie(movie) });
  } catch (err) {
    next(err);
  }
});

export default router;

