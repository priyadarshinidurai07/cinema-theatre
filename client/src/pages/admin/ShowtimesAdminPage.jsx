import { useEffect, useState } from 'react';
import { Plus, Trash2, AlertCircle, CalendarClock } from 'lucide-react';
import { apiFetch } from '../../lib/api.js';
import { showtimeFormSchema } from '../../lib/validators.js';
import { formatCurrency, formatDate, formatTime } from '../../lib/format.js';

export default function ShowtimesAdminPage() {
  const [showtimes, setShowtimes] = useState([]);
  const [movies, setMovies] = useState([]);
  const [screens, setScreens] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    movieId: '',
    screenId: '',
    date: new Date().toISOString().slice(0, 10),
    time: '19:00',
    basePrice: 14,
    vipPrice: 20,
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [stRes, mRes, scRes] = await Promise.all([
        apiFetch('/api/admin/showtimes'),
        apiFetch('/api/admin/movies'),
        apiFetch('/api/admin/screens'),
      ]);
      setShowtimes(stRes.showtimes || []);
      setMovies(mRes.movies || []);
      setScreens(scRes.screens || []);
      if (!form.movieId && mRes.movies?.[0]) {
        setForm((f) => ({ ...f, movieId: String(mRes.movies[0].id) }));
      }
      if (!form.screenId && scRes.screens?.[0]) {
        const sc = scRes.screens[0];
        setForm((f) => ({
          ...f,
          screenId: String(sc.id),
          basePrice: sc.basePrice,
          vipPrice: sc.vipPrice,
        }));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleScreenChange = (screenId) => {
    const sc = screens.find((s) => String(s.id) === String(screenId));
    setForm((f) => ({
      ...f,
      screenId,
      basePrice: sc ? sc.basePrice : f.basePrice,
      vipPrice: sc ? sc.vipPrice : f.vipPrice,
    }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    const parsed = showtimeFormSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Validation failed');
      return;
    }

    const d = parsed.data;
    const startTime = new Date(`${d.date}T${d.time}:00`).toISOString();

    setSubmitting(true);
    try {
      await apiFetch('/api/admin/showtimes', {
        method: 'POST',
        body: JSON.stringify({
          movieId: d.movieId,
          screenId: d.screenId,
          startTime,
          basePrice: d.basePrice,
          vipPrice: d.vipPrice,
        }),
      });
      loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    await apiFetch(`/api/admin/showtimes/${id}`, { method: 'DELETE' });
    loadAll();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
          Showtimes Management
        </h1>
        <p className="text-sm text-zinc-400">
          Schedule screenings with automatic overlap conflict detection (includes 15m cleanup buffer).
        </p>
      </div>

      {/* Schedule Form */}
      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-white/10 bg-[#12131a] p-5 sm:p-6 space-y-4"
      >
        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
          <CalendarClock className="h-5 w-5 text-red-500" />
          Schedule New Showtime
        </h2>

        {error && (
          <div className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 text-xs text-red-200">
            <AlertCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <label className="text-xs font-semibold text-zinc-400">Movie</label>
            <select
              value={form.movieId}
              onChange={(e) => setForm((f) => ({ ...f, movieId: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-white/10 bg-[#191b24] px-3 py-2.5 text-sm text-white focus:border-red-500 focus:outline-none"
            >
              {movies.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title} ({m.runtime}m)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-zinc-400">Screen</label>
            <select
              value={form.screenId}
              onChange={(e) => handleScreenChange(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/10 bg-[#191b24] px-3 py-2.5 text-sm text-white focus:border-red-500 focus:outline-none"
            >
              {screens.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-zinc-400">Date</label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white focus:border-red-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-zinc-400">Start Time</label>
            <input
              type="time"
              value={form.time}
              onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white focus:border-red-500 focus:outline-none"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-500 disabled:opacity-50 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              {submitting ? 'Scheduling...' : 'Schedule'}
            </button>
          </div>
        </div>
      </form>

      {/* Showtimes Table */}
      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#12131a]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/10 bg-white/[0.03] text-xs uppercase text-zinc-400">
            <tr>
              <th className="px-4 py-3.5">Movie</th>
              <th className="px-4 py-3.5">Screen</th>
              <th className="px-4 py-3.5">Date &amp; Window</th>
              <th className="px-4 py-3.5">Pricing</th>
              <th className="px-4 py-3.5">Booked</th>
              <th className="px-4 py-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-zinc-500">
                  Loading showtimes...
                </td>
              </tr>
            ) : (
              showtimes.slice(0, 40).map((st) => (
                <tr key={st.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3 font-semibold text-white">
                    {st.movie?.title}
                  </td>
                  <td className="px-4 py-3 text-zinc-300">{st.screen?.name}</td>
                  <td className="px-4 py-3 text-zinc-300">
                    {formatDate(st.startTime)} &bull; {formatTime(st.startTime)} –{' '}
                    {formatTime(st.endTime)}
                  </td>
                  <td className="px-4 py-3 text-xs text-zinc-400">
                    Std {formatCurrency(st.basePrice)} / VIP{' '}
                    <span className="text-amber-400">{formatCurrency(st.vipPrice)}</span>
                  </td>
                  <td className="px-4 py-3 text-zinc-300">
                    {st.bookedSeatsCount} / {st.screen.rows * st.screen.cols}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleDelete(st.id)}
                      className="rounded-lg border border-red-500/20 p-2 text-red-400 hover:bg-red-500/15 cursor-pointer"
                      title="Delete showtime"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

