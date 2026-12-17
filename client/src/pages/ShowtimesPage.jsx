import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarDays, Clock, Film, MapPin, Armchair } from 'lucide-react';
import { apiFetch } from '../lib/api.js';
import {
  formatCurrency,
  formatRuntime,
  formatScreenType,
  formatTime,
  getNextDays,
} from '../lib/format.js';

export default function ShowtimesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const days = useMemo(() => getNextDays(7), []);

  const selectedDate = searchParams.get('date') || days[0].iso;
  const selectedMovieId = searchParams.get('movieId') || '';

  const [showtimes, setShowtimes] = useState([]);
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/movies?status=NOW_SHOWING')
      .then((d) => setMovies(d.movies || []))
      .catch(() => setMovies([]));
  }, []);

  useEffect(() => {
    setLoading(true);
    const qs = new URLSearchParams({ date: selectedDate });
    if (selectedMovieId) qs.set('movieId', selectedMovieId);

    apiFetch(`/api/showtimes?${qs.toString()}`)
      .then((d) => setShowtimes(d.showtimes || []))
      .catch(() => setShowtimes([]))
      .finally(() => setLoading(false));
  }, [selectedDate, selectedMovieId]);

  const setDate = (iso) => {
    const next = new URLSearchParams(searchParams);
    next.set('date', iso);
    setSearchParams(next);
  };

  const setMovieFilter = (movieId) => {
    const next = new URLSearchParams(searchParams);
    if (!movieId) next.delete('movieId');
    else next.set('movieId', movieId);
    setSearchParams(next);
  };

  // Group showtimes by movieId
  const groupedByMovie = useMemo(() => {
    const map = new Map();
    for (const st of showtimes) {
      if (!st.movie) continue;
      if (!map.has(st.movie.id)) {
        map.set(st.movie.id, { movie: st.movie, items: [] });
      }
      map.get(st.movie.id).items.push(st);
    }
    return Array.from(map.values());
  }, [showtimes]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 min-h-screen">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-500">
            Select Date &amp; Screen
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-white">
            Showtimes
          </h1>
        </div>

        {/* Movie filter dropdown */}
        <div className="flex items-center gap-2">
          <select
            value={selectedMovieId}
            onChange={(e) => setMovieFilter(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#12131a] px-4 py-2.5 text-sm text-zinc-100 focus:border-red-500 focus:outline-none"
          >
            <option value="">All Now-Showing Movies</option>
            {movies.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Horizontal Date Strip */}
      <div className="mb-8 flex gap-3 overflow-x-auto pb-2">
        {days.map((day) => {
          const active = day.iso === selectedDate;
          return (
            <button
              key={day.iso}
              onClick={() => setDate(day.iso)}
              className={`flex min-w-[96px] flex-col items-center rounded-2xl border px-4 py-3 transition cursor-pointer ${
                active
                  ? 'border-red-500 bg-red-600 text-white shadow-lg shadow-red-600/30'
                  : 'border-white/10 bg-[#12131a] text-zinc-300 hover:border-white/25 hover:bg-white/5'
              }`}
            >
              <span className={`text-[11px] font-semibold uppercase ${active ? 'text-red-100' : 'text-zinc-400'}`}>
                {day.dayName}
              </span>
              <span className="mt-0.5 font-display text-2xl font-extrabold">
                {day.dayNum}
              </span>
              <span className={`text-xs ${active ? 'text-red-100' : 'text-zinc-500'}`}>
                {day.month}
              </span>
            </button>
          );
        })}
      </div>

      {/* Showtimes List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-44 rounded-2xl bg-zinc-900 animate-pulse" />
          ))}
        </div>
      ) : groupedByMovie.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#12131a] py-20 text-center">
          <CalendarDays className="h-12 w-12 text-zinc-600" />
          <h3 className="mt-4 font-display text-xl font-bold text-white">
            No showtimes scheduled for this selection
          </h3>
          <p className="mt-1 text-sm text-zinc-400">
            Try picking another date or clearing the movie filter.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedByMovie.map(({ movie, items }) => (
            <div
              key={movie.id}
              className="rounded-2xl border border-white/10 bg-[#12131a] p-5 sm:p-6"
            >
              <div className="flex flex-col gap-5 sm:flex-row">
                <Link to={`/movies/${movie.id}`} className="w-24 sm:w-28 shrink-0">
                  <img
                    src={movie.posterUrl}
                    alt={movie.title}
                    className="aspect-[2/3] w-full rounded-xl object-cover border border-white/10"
                  />
                </Link>

                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      to={`/movies/${movie.id}`}
                      className="font-display text-xl sm:text-2xl font-bold text-white hover:text-red-400 transition"
                    >
                      {movie.title}
                    </Link>
                    <span className="rounded border border-white/15 px-2 py-0.5 text-[11px] font-bold text-zinc-300">
                      {movie.ageRating}
                    </span>
                  </div>

                  <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-zinc-400">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> {formatRuntime(movie.runtime)}
                    </span>
                    <span>&bull;</span>
                    <span>{movie.genres.join(', ')}</span>
                    <span>&bull;</span>
                    <span>{movie.language}</span>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((st) => {
                      const isPast = new Date(st.startTime) <= new Date();
                      const soldOut = st.availableSeatsCount === 0;
                      const disabled = isPast || soldOut;

                      return (
                        <Link
                          key={st.id}
                          to={disabled ? '#' : `/book/${st.id}`}
                          onClick={(e) => disabled && e.preventDefault()}
                          className={`group rounded-xl border p-3.5 transition ${
                            disabled
                              ? 'border-white/5 bg-white/[0.02] opacity-45 cursor-not-allowed'
                              : 'border-white/10 bg-[#181a24] hover:border-red-500/70 hover:bg-red-600/10'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-display text-lg font-extrabold text-white group-hover:text-red-400 transition">
                              {formatTime(st.startTime)}
                            </span>
                            <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300 border border-amber-400/30">
                              {formatScreenType(st.screen.screenType)}
                            </span>
                          </div>
                          <div className="mt-2 flex items-center justify-between text-xs text-zinc-400">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5 text-zinc-500" />
                              {st.screen.name}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Armchair className="h-3.5 w-3.5 text-zinc-500" />
                              {soldOut ? 'Sold Out' : `${st.availableSeatsCount} left`}
                            </span>
                          </div>
                          <div className="mt-2 border-t border-white/10 pt-2 flex items-center justify-between text-[11px] text-zinc-400">
                            <span>Std {formatCurrency(st.basePrice)}</span>
                            <span className="text-amber-400">VIP {formatCurrency(st.vipPrice)}</span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

