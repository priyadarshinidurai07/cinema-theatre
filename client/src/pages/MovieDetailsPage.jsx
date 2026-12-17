import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Globe,
  Star,
  Ticket,
  Users,
  Video,
} from 'lucide-react';
import { apiFetch } from '../lib/api.js';
import {
  formatDate,
  formatRuntime,
  formatTime,
  getYouTubeEmbedUrl,
} from '../lib/format.js';

export default function MovieDetailsPage() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    apiFetch(`/api/movies/${id}`)
      .then((data) => setMovie(data.movie))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16">
        <div className="h-96 rounded-3xl bg-zinc-900 animate-pulse" />
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h2 className="font-display text-2xl font-bold text-white">Movie Not Found</h2>
        <p className="mt-2 text-zinc-400">{error || 'This movie may have been removed.'}</p>
        <Link
          to="/movies"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Movies
        </Link>
      </div>
    );
  }

  const embedUrl = getYouTubeEmbedUrl(movie.trailerUrl);
  const isComingSoon = movie.status === 'COMING_SOON';

  return (
    <div className="min-h-screen pb-16">
      {/* Backdrop Hero */}
      <div className="relative h-[360px] sm:h-[440px] w-full overflow-hidden">
        <img
          src={movie.backdropUrl}
          alt={movie.title}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090d] via-[#09090d]/70 to-black/30" />
        <div className="absolute top-6 left-4 sm:left-8">
          <Link
            to="/movies"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/60 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md hover:bg-black/80 transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> All Movies
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 mx-auto -mt-44 max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-8 lg:flex-row"
        >
          {/* Poster */}
          <div className="w-56 sm:w-64 shrink-0 mx-auto lg:mx-0">
            <img
              src={movie.posterUrl}
              alt={movie.title}
              className="aspect-[2/3] w-full rounded-2xl border border-white/15 object-cover shadow-2xl"
            />
          </div>

          {/* Info */}
          <div className="flex-1 pt-2 lg:pt-16">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
                  isComingSoon
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                    : 'bg-red-600/20 text-red-400 border border-red-500/40'
                }`}
              >
                {isComingSoon ? 'Coming Soon' : 'Now Showing'}
              </span>
              <span className="rounded-md border border-white/15 bg-white/5 px-2.5 py-0.5 text-xs font-bold text-white">
                {movie.ageRating}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-0.5 text-xs font-bold text-amber-400">
                <Star className="h-3.5 w-3.5 fill-amber-400" />
                {movie.rating.toFixed(1)} / 10
              </span>
            </div>

            <h1 className="mt-4 font-display text-3xl sm:text-5xl font-black tracking-tight text-white">
              {movie.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-5 text-sm text-zinc-300">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-red-400" />
                {formatRuntime(movie.runtime)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Globe className="h-4 w-4 text-red-400" />
                {movie.language}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-red-400" />
                Release: {formatDate(movie.releaseDate)}
              </span>
            </div>

            {/* Genre tags */}
            <div className="mt-4 flex flex-wrap gap-2">
              {movie.genres.map((g) => (
                <span
                  key={g}
                  className="rounded-lg border border-white/10 bg-[#161822] px-3 py-1 text-xs font-semibold text-zinc-200"
                >
                  {g}
                </span>
              ))}
            </div>

            <p className="mt-6 max-w-3xl text-base leading-relaxed text-zinc-300">
              {movie.synopsis}
            </p>

            {/* Cast & Director */}
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 max-w-3xl rounded-2xl border border-white/10 bg-[#12131a] p-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Director
                </p>
                <p className="mt-1 text-sm font-semibold text-white">{movie.director}</p>
              </div>
              <div>
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  <Users className="h-3.5 w-3.5" /> Starring Cast
                </p>
                <p className="mt-1 text-sm text-zinc-200">{movie.cast.join(', ')}</p>
              </div>
            </div>

            {/* CTA */}
            <div className="mt-7 flex flex-wrap items-center gap-4">
              {isComingSoon ? (
                <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 px-5 py-3 text-sm font-medium text-amber-300">
                  Tickets will open closer to {formatDate(movie.releaseDate)}
                </div>
              ) : (
                <Link
                  to={`/showtimes?movieId=${movie.id}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-7 py-3.5 text-sm font-bold text-white shadow-xl shadow-red-600/30 hover:bg-red-500 transition"
                >
                  <Ticket className="h-4 w-4" />
                  Book Tickets
                </Link>
              )}
            </div>
          </div>
        </motion.div>

        {/* Upcoming Showtimes Quick Strip */}
        {!isComingSoon && movie.showtimes?.length > 0 && (
          <div className="mt-12 rounded-2xl border border-white/10 bg-[#12131a] p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="font-display text-xl font-bold text-white">
                Upcoming Showtimes
              </h2>
              <Link
                to={`/showtimes?movieId=${movie.id}`}
                className="text-xs font-semibold text-red-400 hover:text-red-300"
              >
                See All Dates &rarr;
              </Link>
            </div>
            <div className="flex flex-wrap gap-3">
              {movie.showtimes.slice(0, 8).map((st) => (
                <Link
                  key={st.id}
                  to={`/book/${st.id}`}
                  className="rounded-xl border border-white/10 bg-[#191b24] px-4 py-2.5 hover:border-red-500/60 hover:bg-red-600/10 transition"
                >
                  <p className="text-sm font-bold text-white">{formatTime(st.startTime)}</p>
                  <p className="text-[11px] text-zinc-400">
                    {formatDate(st.startTime)} &bull; {st.screen?.name}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Embedded Trailer */}
        <div className="mt-12">
          <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-white mb-5">
            <Video className="h-5 w-5 text-red-500" />
            Official Trailer
          </h2>
          {embedUrl ? (
            <div className="aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl">
              <iframe
                src={embedUrl}
                title={`${movie.title} Trailer`}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-[#12131a] p-8 text-center">
              <p className="text-sm text-zinc-400">Trailer preview available externally:</p>
              <a
                href={movie.trailerUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-block rounded-xl bg-red-600 px-5 py-2 text-sm font-semibold text-white"
              >
                Watch Trailer
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

