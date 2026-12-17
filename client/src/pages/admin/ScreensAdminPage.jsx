import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Monitor, X } from 'lucide-react';
import { apiFetch } from '../../lib/api.js';
import { screenFormSchema } from '../../lib/validators.js';
import { formatCurrency, formatScreenType } from '../../lib/format.js';
import SeatMap from '../../components/SeatMap.jsx';

const ROW_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

const EMPTY_SCREEN = {
  name: '',
  screenType: 'STANDARD',
  rows: 8,
  cols: 10,
  vipRows: ['G', 'H'],
  basePrice: 12,
  vipPrice: 18,
};

export default function ScreensAdminPage() {
  const [screens, setScreens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_SCREEN);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadScreens = () => {
    setLoading(true);
    apiFetch('/api/admin/screens')
      .then((d) => setScreens(d.screens || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadScreens();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_SCREEN);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (sc) => {
    setEditingId(sc.id);
    setForm({
      name: sc.name,
      screenType: sc.screenType,
      rows: sc.rows,
      cols: sc.cols,
      vipRows: sc.vipRows || [],
      basePrice: sc.basePrice,
      vipPrice: sc.vipPrice,
    });
    setError('');
    setModalOpen(true);
  };

  const toggleVipRow = (letter) => {
    setForm((f) => ({
      ...f,
      vipRows: f.vipRows.includes(letter)
        ? f.vipRows.filter((r) => r !== letter)
        : [...f.vipRows, letter].sort(),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    const parsed = screenFormSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Validation failed');
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await apiFetch(`/api/admin/screens/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(parsed.data),
        });
      } else {
        await apiFetch('/api/admin/screens', {
          method: 'POST',
          body: JSON.stringify(parsed.data),
        });
      }
      setModalOpen(false);
      loadScreens();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    await apiFetch(`/api/admin/screens/${id}`, { method: 'DELETE' });
    loadScreens();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            Screens &amp; Seat Layouts
          </h1>
          <p className="text-sm text-zinc-400">
            Configure auditorium capacities, VIP rows, and default ticket pricing.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-500 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Screen
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-56 rounded-2xl bg-zinc-900 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {screens.map((sc) => (
            <div
              key={sc.id}
              className="rounded-2xl border border-white/10 bg-[#12131a] p-5 space-y-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                    <Monitor className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-white">
                      {sc.name}
                    </h3>
                    <span className="text-xs font-semibold text-amber-400">
                      {formatScreenType(sc.screenType)}
                    </span>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => openEdit(sc)}
                    className="rounded-lg border border-white/10 p-2 text-zinc-300 hover:bg-white/10 cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(sc.id)}
                    className="rounded-lg border border-red-500/20 p-2 text-red-400 hover:bg-red-500/15 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-[#181a24] p-3 text-xs">
                <div>
                  <p className="text-zinc-500">Layout</p>
                  <p className="font-bold text-white">
                    {sc.rows} rows &times; {sc.cols} seats ({sc.rows * sc.cols} total)
                  </p>
                </div>
                <div>
                  <p className="text-zinc-500">VIP Rows</p>
                  <p className="font-bold text-amber-400">
                    {sc.vipRows?.length ? sc.vipRows.join(', ') : 'None'}
                  </p>
                </div>
                <div>
                  <p className="text-zinc-500">Standard Price</p>
                  <p className="font-bold text-white">{formatCurrency(sc.basePrice)}</p>
                </div>
                <div>
                  <p className="text-zinc-500">VIP Price</p>
                  <p className="font-bold text-amber-400">{formatCurrency(sc.vipPrice)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-white/15 bg-[#12131a] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="font-display text-xl font-bold text-white">
                {editingId ? 'Edit Screen' : 'Add New Screen'}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
                {error}
              </div>
            )}

            <form onSubmit={handleSave} className="mt-5 space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-zinc-400">Screen Name</label>
                  <input
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="Screen 4 Dolby Atmos"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm text-white focus:border-red-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-400">Screen Type</label>
                  <select
                    value={form.screenType}
                    onChange={(e) => setForm((f) => ({ ...f, screenType: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#191b24] px-3.5 py-2 text-sm text-white focus:border-red-500 focus:outline-none"
                  >
                    <option value="STANDARD">Standard 2D</option>
                    <option value="IMAX">IMAX Laser</option>
                    <option value="VIP_RECLINER">VIP Recliner</option>
                    <option value="DOLBY_ATMOS">Dolby Atmos</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-400">Rows (4–10, A–J)</label>
                  <input
                    type="number"
                    min={4}
                    max={10}
                    value={form.rows}
                    onChange={(e) => setForm((f) => ({ ...f, rows: Number(e.target.value) }))}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm text-white focus:border-red-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-400">Seats per Row (4–18)</label>
                  <input
                    type="number"
                    min={4}
                    max={18}
                    value={form.cols}
                    onChange={(e) => setForm((f) => ({ ...f, cols: Number(e.target.value) }))}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm text-white focus:border-red-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-400">Standard Price ($)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={form.basePrice}
                    onChange={(e) => setForm((f) => ({ ...f, basePrice: Number(e.target.value) }))}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm text-white focus:border-red-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-400">VIP Price ($)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={form.vipPrice}
                    onChange={(e) => setForm((f) => ({ ...f, vipPrice: Number(e.target.value) }))}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm text-white focus:border-red-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* VIP Row Selector */}
              <div>
                <p className="text-xs font-semibold text-zinc-400 mb-2">
                  Select VIP Rows
                </p>
                <div className="flex flex-wrap gap-2">
                  {ROW_LETTERS.slice(0, Math.min(10, Math.max(4, form.rows))).map((letter) => {
                    const active = form.vipRows.includes(letter);
                    return (
                      <button
                        type="button"
                        key={letter}
                        onClick={() => toggleVipRow(letter)}
                        className={`h-8 w-8 rounded-lg text-xs font-bold border transition cursor-pointer ${
                          active
                            ? 'border-amber-400 bg-amber-500/25 text-amber-300'
                            : 'border-white/10 bg-white/5 text-zinc-400 hover:text-white'
                        }`}
                      >
                        {letter}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Live Preview */}
              <div className="rounded-2xl border border-white/10 bg-[#0b0c10] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-3 text-center">
                  Live Seat Layout Preview
                </p>
                <SeatMap
                  rows={Math.min(10, Math.max(4, form.rows))}
                  cols={Math.min(18, Math.max(4, form.cols))}
                  vipRows={form.vipRows}
                  basePrice={form.basePrice}
                  vipPrice={form.vipPrice}
                  readOnly
                />
              </div>

              <div className="flex justify-end gap-3">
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
                  {saving ? 'Saving...' : editingId ? 'Save Screen' : 'Create Screen'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

