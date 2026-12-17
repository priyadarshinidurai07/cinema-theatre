import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Film } from 'lucide-react';
import { apiFetch } from '../lib/api.js';
import MovieCard from '../components/MovieCard.jsx';

export default function MoviesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [movies, setMovies] = useState([]);
  const [filtersMeta, setFiltersMeta] = useState({ genres: [], languages: [] });
  const [loading, setLoading] = useState(true);

  const search = searchParams.get('search') || '';
  const genre = searchParams.get('genre') || 'all';
  const language = searchParams.get('language') || 'all';
  const status = searchParams.get('status') || 'ALL';
  const sort = searchParams.get('sort') || 'releaseDate_desc';

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all' || value === 'ALL') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next);
  };

  useEffect(() => {
    setLoading(true);
    const qs = new URLSearchParams();
    if (search) qs.set('search', search);
    if (genre && genre !== 'all') qs.set('genre', genre);
    if (language && language !== 'all') qs.set('language', language);
    if (status && status !== 'ALL') qs.set('status', status);
    if (sort) qs.set('sort', sort);

    apiFetch(`/api/movies?${qs.toString()}`)
      .then((data) => {
        setMovies(data.movies || []);
        if (data.filters) setFiltersMeta(data.filters);
      })
      .catch(() => setMovies([]))
      .finally(() => setLoading(false));
  }, [search, genre, language, status, sort]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-500">
          CineMax Catalogue
        </p>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-white">
          Explore Movies
        </h1>
      </div>

      {/* Filter Bar */}
      <div className="mb-8 rounded-2xl border border-white/10 bg-[#12131a] p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {/* Search */}
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => updateParam('search', e.target.value)}
              placeholder="Search title, director, cast..."
              className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-9 pr-4 text-sm text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none"
            />
          </div>

          {/* Genre */}
          <select
            value={genre}
            onChange={(e) => updateParam('genre', e.target.value)}
            className="rounded-xl border border-white/10 bg-[#191b24] px-3 py-2.5 text-sm text-zinc-100 focus:border-red-500 focus:outline-none"
          >
            <option value="all">All Genres</option>
            {filtersMeta.genres.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>

          {/* Language */}
          <select
            value={language}
            onChange={(e) => updateParam('language', e.target.value)}
            className="rounded-xl border border-white/10 bg-[#191b24] px-3 py-2.5 text-sm text-zinc-100 focus:border-red-500 focus:outline-none"
          >
            <option value="all">All Languages</option>
            {filtersMeta.languages.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>

          {/* Sort */}
          <select
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="rounded-xl border border-white/10 bg-[#191b24] px-3 py-2.5 text-sm text-zinc-100 focus:border-red-500 focus:outline-none"
          >
            <option value="releaseDate_desc">Release Date (Newest)</option>
            <option value="releaseDate_asc">Release Date (Oldest)</option>
            <option value="rating_desc">Rating (High to Low)</option>
            <option value="rating_asc">Rating (Low to High)</option>
          </select>
        </div>

        {/* Status Pills */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-zinc-400 mr-1" />
            {[
              { id: 'ALL', label: 'All Movies' },
              { id: 'NOW_SHOWING', label: 'Now Showing' },
              { id: 'COMING_SOON', label: 'Coming Soon' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => updateParam('status', tab.id)}
                className={`rounded-full px-3.5 py-1 text-xs font-semibold transition cursor-pointer ${
                  status === tab.id
                    ? 'bg-red-600 text-white'
                    : 'bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <p className="text-xs text-zinc-400">
            Showing <span className="font-semibold text-white">{movies.length}</span> titles
          </p>
        </div>
      </div>

      {/* Movie Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="aspect-[2/3] rounded-2xl bg-zinc-900 animate-pulse" />
          ))}
        </div>
      ) : movies.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#12131a] py-20 text-center">
          <Film className="h-12 w-12 text-zinc-600" />
          <h3 className="mt-4 font-display text-xl font-bold text-white">No movies found</h3>
          <p className="mt-1 text-sm text-zinc-400">
            Try adjusting your search query or clearing some filters.
          </p>
          <button
            onClick={() => setSearchParams({})}
            className="mt-5 rounded-xl bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-500 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {movies.map((movie, idx) => (
            <MovieCard key={movie.id} movie={movie} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
}

