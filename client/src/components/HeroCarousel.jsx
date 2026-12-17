import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Play,
  Star,
  Ticket,
} from 'lucide-react';
import { formatRuntime } from '../lib/format.js';

export default function HeroCarousel({ movies = [] }) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (movies.length <= 1) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % movies.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [movies.length]);

  if (!movies.length) return null;
  const movie = movies[current % movies.length];

  const prev = () => setCurrent((c) => (c - 1 + movies.length) % movies.length);
  const next = () => setCurrent((c) => (c + 1) % movies.length);

  return (
    <section className="relative h-[520px] sm:h-[580px] lg:h-[640px] w-full overflow-hidden bg-[#07070b]">
      <AnimatePresence mode="wait">
        <motion.div
          key={movie.id}
          initial={{ opacity: 0, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="absolute inset-0"
        >
          <img
            src={movie.backdropUrl}
            alt={movie.title}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = '/uploads/seed/solar-eclipse-backdrop.svg';
            }}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#09090d] via-[#09090d]/80 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#09090d] via-transparent to-[#09090d]/40" />
        </motion.div>
      </AnimatePresence>

      <div className="relative z-10 mx-auto flex h-full max-w-7xl items-end pb-14 sm:items-center sm:pb-0 px-4 sm:px-6 lg:px-8">
        <motion.div
          key={`content-${movie.id}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="max-w-2xl"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-red-500/35 bg-red-600/15 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-red-400 backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
            Now Showing in IMAX &amp; VIP
          </div>

          <h1 className="mt-4 font-display text-3xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
            {movie.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-zinc-300">
            <span className="inline-flex items-center gap-1.5 font-semibold text-amber-400">
              <Star className="h-4 w-4 fill-amber-400" />
              {movie.rating.toFixed(1)} / 10
            </span>
            <span className="rounded border border-white/20 px-2 py-0.5 text-xs font-bold text-white">
              {movie.ageRating}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-zinc-400" />
              {formatRuntime(movie.runtime)}
            </span>
            <span className="text-zinc-400">{movie.genres.join(' • ')}</span>
          </div>

          <p className="mt-4 line-clamp-3 text-sm sm:text-base leading-relaxed text-zinc-300">
            {movie.synopsis}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <Link
              to={`/showtimes?movieId=${movie.id}`}
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-red-600/30 hover:bg-red-500 transition"
            >
              <Ticket className="h-4 w-4" />
              Book Tickets
            </Link>
            <Link
              to={`/movies/${movie.id}`}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md hover:bg-white/20 transition"
            >
              <Play className="h-4 w-4 fill-white" />
              Trailer &amp; Details
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Controls */}
      {movies.length > 1 && (
        <>
          <button
            onClick={prev}
            aria-label="Previous slide"
            className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white backdrop-blur-md hover:bg-red-600 transition cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={next}
            aria-label="Next slide"
            className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white backdrop-blur-md hover:bg-red-600 transition cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
            {movies.map((m, idx) => (
              <button
                key={m.id}
                onClick={() => setCurrent(idx)}
                aria-label={`Slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === current ? 'w-8 bg-red-600' : 'w-2 bg-white/35 hover:bg-white/60'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

