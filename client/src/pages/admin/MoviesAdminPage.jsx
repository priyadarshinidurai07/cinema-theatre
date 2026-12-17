import { useEffect, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Upload,
  Search,
  X,
  AlertTriangle,
} from 'lucide-react';
import { apiFetch } from '../../lib/api.js';
import { movieFormSchema } from '../../lib/validators.js';
import { formatDate, formatRuntime } from '../../lib/format.js';

const EMPTY_FORM = {
  title: '',
  synopsis: '',
  genresText: 'Sci-Fi, Action',
  language: 'English',
  runtime: 130,
  rating: 8.2,
  ageRating: 'PG-13',
  releaseDate: new Date().toISOString().slice(0, 10),
  status: 'NOW_SHOWING',
  castText: '',
  director: '',
  posterUrl: '',
  backdropUrl: '',
  trailerUrl: 'https://www.youtube.com/watch?v=zSWdZVtXT7E',
};

export default function MoviesAdminPage() {
  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadMovies = () => {
    setLoading(true);
    apiFetch('/api/admin/movies')
      .then((d) => setMovies(d.movies || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadMovies();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setApiError('');
    setModalOpen(true);
  };

  const openEdit = (m) => {
    setEditingId(m.id);
    setForm({
      title: m.title,
      synopsis: m.synopsis,
      genresText: m.genres.join(', '),
      language: m.language,
      runtime: m.runtime,
      rating: m.rating,
      ageRating: m.ageRating,
      releaseDate: new Date(m.releaseDate).toISOString().slice(0, 10),
      status: m.status,
      castText: m.cast.join(', '),
      director: m.director,
      posterUrl: m.posterUrl,
      backdropUrl: m.backdropUrl,
      trailerUrl: m.trailerUrl,
    });
    setFormErrors({});
    setApiError('');
    setModalOpen(true);
  };

  const handlePosterUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setApiError('');
    try {
      const fd = new FormData();
      fd.append('poster', file);
      const res = await apiFetch('/api/admin/upload', {
        method: 'POST',
        body: fd,
      });
      setForm((f) => ({
        ...f,
        posterUrl: res.url,
        backdropUrl: f.backdropUrl || res.url,
      }));
    } catch (err) {
      setApiError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormErrors({});
    setApiError('');

    const parsed = movieFormSchema.safeParse(form);
    if (!parsed.success) {
      const errs = {};
      for (const issue of parsed.error.issues) {
        errs[issue.path[0]] = issue.message;
      }
      setFormErrors(errs);
      return;
    }

    const d = parsed.data;
    const payload = {
      title: d.title,
      synopsis: d.synopsis,
      genres: d.genresText.split(',').map((s) => s.trim()).filter(Boolean),
      language: d.language,
      runtime: d.runtime,
      rating: d.rating,
      ageRating: d.ageRating,
      releaseDate: d.releaseDate,
      status: d.status,
      cast: d.castText.split(',').map((s) => s.trim()).filter(Boolean),
      director: d.director,
      posterUrl: d.posterUrl,
      backdropUrl: d.backdropUrl,
      trailerUrl: d.trailerUrl,
    };

    setSaving(true);
    try {
      if (editingId) {
        await apiFetch(`/api/admin/movies/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch('/api/admin/movies', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setModalOpen(false);
      loadMovies();
    } catch (err) {
      setApiError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/admin/movies/${deleteTarget.id}`, { method: 'DELETE' });
      setDeleteTarget(null);
      loadMovies();
    } finally {
      setDeleting(false);
    }
  };

  const filtered = movies.filter((m) =>
    m.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            Movies Management
          </h1>
          <p className="text-sm text-zinc-400">
            Create, edit, upload posters, and manage release statuses.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-500 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Movie
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter movies by title..."
          className="w-full rounded-xl border border-white/10 bg-[#12131a] py-2 pl-10 pr-4 text-sm text-white focus:border-red-500 focus:outline-none"
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#12131a]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/10 bg-white/[0.03] text-xs uppercase text-zinc-400">
            <tr>
              <th className="px-4 py-3.5">Movie</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Runtime</th>
              <th className="px-4 py-3.5">Rating</th>
              <th className="px-4 py-3.5">Release</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-zinc-500">
                  Loading movies...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-zinc-500">
                  No movies found.
                </td>
              </tr>
            ) : (
              filtered.map((m) => (
                <tr key={m.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={m.posterUrl}
                        alt={m.title}
                        className="h-12 w-8 rounded object-cover border border-white/10"
                      />
                      <div>
                        <p className="font-semibold text-white">{m.title}</p>
                        <p className="text-xs text-zinc-400">
                          {m.genres.join(', ')} &bull; {m.language}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        m.status === 'NOW_SHOWING'
                          ? 'bg-red-600/20 text-red-400'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {m.status === 'NOW_SHOWING' ? 'Now Showing' : 'Coming Soon'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-zinc-300">{formatRuntime(m.runtime)}</td>
                  <td className="px-4 py-3 text-amber-400 font-semibold">★ {m.rating.toFixed(1)}</td>
                  <td className="px-4 py-3 text-zinc-400">{formatDate(m.releaseDate)}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        onClick={() => openEdit(m)}
                        className="rounded-lg border border-white/10 p-2 text-zinc-300 hover:bg-white/10 cursor-pointer"
                        title="Edit"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(m)}
                        className="rounded-lg border border-red-500/20 p-2 text-red-400 hover:bg-red-500/15 cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/15 bg-[#12131a] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="font-display text-xl font-bold text-white">
                {editingId ? 'Edit Movie' : 'Add New Movie'}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {apiError && (
              <div className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
                {apiError}
              </div>
            )}

            <form onSubmit={handleSave} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-zinc-400">Title</label>
                <input
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm text-white focus:border-red-500 focus:outline-none"
                />
                {formErrors.title && <p className="mt-1 text-xs text-red-400">{formErrors.title}</p>}
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-zinc-400">Synopsis</label>
                <textarea
                  rows={3}
                  value={form.synopsis}
                  onChange={(e) => setForm((f) => ({ ...f, synopsis: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm text-white focus:border-red-500 focus:outline-none"
                />
                {formErrors.synopsis && <p className="mt-1 text-xs text-red-400">{formErrors.synopsis}</p>}
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-400">Genres (comma separated)</label>
                <input
                  value={form.genresText}
                  onChange={(e) => setForm((f) => ({ ...f, genresText: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm text-white focus:border-red-500 focus:outline-none"
                />
                {formErrors.genresText && <p className="mt-1 text-xs text-red-400">{formErrors.genresText}</p>}
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-400">Language</label>
                <input
                  value={form.language}
                  onChange={(e) => setForm((f) => ({ ...f, language: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm text-white focus:border-red-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-400">Runtime (minutes)</label>
                <input
                  type="number"
                  value={form.runtime}
                  onChange={(e) => setForm((f) => ({ ...f, runtime: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm text-white focus:border-red-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-400">Rating (0–10)</label>
                <input
                  type="number"
                  step="0.1"
                  value={form.rating}
                  onChange={(e) => setForm((f) => ({ ...f, rating: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm text-white focus:border-red-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-400">Age Rating</label>
                <input
                  value={form.ageRating}
                  onChange={(e) => setForm((f) => ({ ...f, ageRating: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm text-white focus:border-red-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-400">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-[#191b24] px-3.5 py-2 text-sm text-white focus:border-red-500 focus:outline-none"
                >
                  <option value="NOW_SHOWING">Now Showing</option>
                  <option value="COMING_SOON">Coming Soon</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-400">Release Date</label>
                <input
                  type="date"
                  value={form.releaseDate}
                  onChange={(e) => setForm((f) => ({ ...f, releaseDate: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm text-white focus:border-red-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-400">Director</label>
                <input
                  value={form.director}
                  onChange={(e) => setForm((f) => ({ ...f, director: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm text-white focus:border-red-500 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-zinc-400">Cast (comma separated)</label>
                <input
                  value={form.castText}
                  onChange={(e) => setForm((f) => ({ ...f, castText: e.target.value }))}
                  placeholder="Actor One, Actor Two"
                  className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm text-white focus:border-red-500 focus:outline-none"
                />
                {formErrors.castText && <p className="mt-1 text-xs text-red-400">{formErrors.castText}</p>}
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-zinc-400">Poster URL or Upload</label>
                <div className="mt-1 flex gap-2">
                  <input
                    value={form.posterUrl}
                    onChange={(e) => setForm((f) => ({ ...f, posterUrl: e.target.value }))}
                    placeholder="https://... or upload an image"
                    className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm text-white focus:border-red-500 focus:outline-none"
                  />
                  <label className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/15 cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? 'Uploading...' : 'Upload'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePosterUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                {formErrors.posterUrl && <p className="mt-1 text-xs text-red-400">{formErrors.posterUrl}</p>}
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-zinc-400">Backdrop URL</label>
                <input
                  value={form.backdropUrl}
                  onChange={(e) => setForm((f) => ({ ...f, backdropUrl: e.target.value }))}
                  placeholder="https://... or /uploads/..."
                  className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm text-white focus:border-red-500 focus:outline-none"
                />
                {formErrors.backdropUrl && <p className="mt-1 text-xs text-red-400">{formErrors.backdropUrl}</p>}
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-zinc-400">YouTube Trailer URL</label>
                <input
                  value={form.trailerUrl}
                  onChange={(e) => setForm((f) => ({ ...f, trailerUrl: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm text-white focus:border-red-500 focus:outline-none"
                />
                {formErrors.trailerUrl && <p className="mt-1 text-xs text-red-400">{formErrors.trailerUrl}</p>}
              </div>

              <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-white/15 px-4 py-2 text-sm text-zinc-300 hover:bg-white/5 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-red-600 px-5 py-2 text-sm font-bold text-white hover:bg-red-500 disabled:opacity-50 cursor-pointer"
                >
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Movie'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-red-500/30 bg-[#12131a] p-6 shadow-2xl">
            <div className="flex items-center gap-3 text-red-400">
              <AlertTriangle className="h-6 w-6" />
              <h3 className="font-display text-lg font-bold text-white">
                Delete Movie?
              </h3>
            </div>
            <p className="mt-3 text-sm text-zinc-300">
              Are you sure you want to delete{' '}
              <span className="font-bold text-white">{deleteTarget.title}</span>? All
              associated showtimes and bookings for this movie will also be removed.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-white/15 px-4 py-2 text-sm text-zinc-300 hover:bg-white/5 cursor-pointer"
              >
                Cancel
              </button>
              <button
                disabled={deleting}
                onClick={confirmDelete}
                className="rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-500 disabled:opacity-50 cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Delete Movie'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

