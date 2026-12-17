import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Speaker, Armchair, Film } from 'lucide-react';
import { apiFetch } from '../lib/api.js';
import HeroCarousel from '../components/HeroCarousel.jsx';
import MovieCard from '../components/MovieCard.jsx';

export default function HomePage() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/movies')
      .then((data) => setMovies(data.movies || []))
      .catch(() => setMovies([]))
      .finally(() => setLoading(false));
  }, []);

  const nowShowing = movies.filter((m) => m.status === 'NOW_SHOWING');
  const comingSoon = movies.filter((m) => m.status === 'COMING_SOON');

  const moviesByLanguage = movies.reduce((acc, movie) => {
    const lang = movie.language || 'Other';
    if (!acc[lang]) acc[lang] = [];
    acc[lang].push(movie);
    return acc;
  }, {});
  const languagePriority = ['Tamil', 'Telugu', 'Hindi', 'Malayalam', 'English'];
  const languageSections = Object.entries(moviesByLanguage).sort((a, b) => {
    const idxA = languagePriority.indexOf(a[0]);
    const idxB = languagePriority.indexOf(b[0]);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return a[0].localeCompare(b[0]);
  });

  return (
    <div className="min-h-screen">
      {/* Hero Carousel */}
      {loading ? (
        <div className="h-[520px] sm:h-[580px] lg:h-[640px] w-full animate-pulse bg-zinc-900" />
      ) : (
        <HeroCarousel movies={nowShowing.slice(0, 5)} />
      )}

      {/* Now Showing Section */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-500">
              In Theatres Today
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-white">
              Now Showing
            </h2>
          </div>
          <Link
            to="/movies?status=NOW_SHOWING"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-300 hover:text-red-400 transition"
          >
            View All <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="aspect-[2/3] rounded-2xl bg-zinc-900 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {nowShowing.map((movie, idx) => (
              <MovieCard key={movie.id} movie={movie} index={idx} />
            ))}
          </div>
        )}
      </section>

      {/* Experience Banner */}
      <section className="border-y border-white/10 bg-gradient-to-b from-[#0e0f17] to-[#09090d]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-[#12131a]/80 p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-600/15 text-red-500">
                <Film className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-white">
                4K Dual-Laser IMAX
              </h3>
              <p className="mt-1.5 text-sm text-zinc-400">
                Floor-to-ceiling precision projection with breathtaking contrast and crystal clarity.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#12131a]/80 p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                <Armchair className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-white">
                VIP Heated Recliners
              </h3>
              <p className="mt-1.5 text-sm text-zinc-400">
                Reserve plush leather VIP rows with extra legroom and unobstructed sightlines.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#12131a]/80 p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-600/15 text-red-500">
                <Speaker className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-white">
                Dolby Atmos 360° Audio
              </h3>
              <p className="mt-1.5 text-sm text-zinc-400">
                Multi-dimensional soundscapes engineered to put you inside every frame.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Coming Soon Section */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
              <Sparkles className="h-3.5 w-3.5" />
              Mark Your Calendar
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-white">
              Coming Soon
            </h2>
          </div>
          <Link
            to="/movies?status=COMING_SOON"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-300 hover:text-amber-400 transition"
          >
            See Upcoming <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {comingSoon.map((movie, idx) => (
            <MovieCard key={movie.id} movie={movie} index={idx} />
          ))}
        </div>
      </section>

      {/* Browse by Language Sections */}
      {!loading && languageSections.length > 0 && (
        <section className="border-t border-white/10 bg-[#07080c] py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
            {languageSections.map(([lang, langMovies]) => (
              <div key={lang}>
                <div className="flex items-end justify-between gap-4 mb-6">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-500">
                      {lang} Cinema
                    </p>
                    <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-white">
                      {lang} Movies ({langMovies.length})
                    </h2>
                  </div>
                  <Link
                    to={`/movies?language=${encodeURIComponent(lang)}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-300 hover:text-red-400 transition"
                  >
                    View All {lang} <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {langMovies.map((movie, idx) => (
                    <MovieCard key={movie.id} movie={movie} index={idx} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

