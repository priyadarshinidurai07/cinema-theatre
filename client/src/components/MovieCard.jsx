import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, Star, Ticket, Calendar } from 'lucide-react';
import { formatDate, formatRuntime } from '../lib/format.js';

export default function MovieCard({ movie, index = 0 }) {
  const isComingSoon = movie.status === 'COMING_SOON';

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.3) }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#12131a] transition-all duration-300 hover:-translate-y-1 hover:border-red-500/40 hover:shadow-2xl hover:shadow-red-950/30"
    >
      <Link to={`/movies/${movie.id}`} className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-900">
        <img
          src={movie.posterUrl}
          alt={movie.title}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = '/uploads/seed/solar-eclipse-poster.svg';
          }}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#12131a] via-transparent to-black/30" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 text-xs font-semibold text-amber-400 backdrop-blur-md border border-amber-400/25">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {movie.rating.toFixed(1)}
          </span>
          <span className="rounded-md bg-black/75 px-2 py-0.5 text-[11px] font-bold tracking-wide text-zinc-200 backdrop-blur-md border border-white/15">
            {movie.ageRating}
          </span>
        </div>

        {isComingSoon && (
          <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-300 backdrop-blur-md border border-amber-400/40">
            <Calendar className="h-3 w-3" />
            {formatDate(movie.releaseDate)}
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <Link to={`/movies/${movie.id}`}>
            <h3 className="font-display text-lg font-bold text-white line-clamp-1 group-hover:text-red-400 transition-colors">
              {movie.title}
            </h3>
          </Link>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-zinc-400">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-zinc-500" />
              {formatRuntime(movie.runtime)}
            </span>
            <span>&bull;</span>
            <span>{movie.language}</span>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {movie.genres.slice(0, 3).map((genre) => (
              <span
                key={genre}
                className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] font-medium text-zinc-300 border border-white/5"
              >
                {genre}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-white/10 flex items-center gap-2">
          {isComingSoon ? (
            <Link
              to={`/movies/${movie.id}`}
              className="flex-1 rounded-xl border border-white/15 bg-white/5 py-2 text-center text-xs font-semibold text-zinc-200 hover:bg-white/10 transition"
            >
              View Details &amp; Trailer
            </Link>
          ) : (
            <Link
              to={`/showtimes?movieId=${movie.id}`}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-red-600 py-2 text-xs font-semibold text-white shadow-md shadow-red-600/25 hover:bg-red-500 transition"
            >
              <Ticket className="h-3.5 w-3.5" />
              Book Tickets
            </Link>
          )}
        </div>
      </div>
    </motion.div>
  );
}

