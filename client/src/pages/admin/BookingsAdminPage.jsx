import { useEffect, useState } from 'react';
import { Search, Eye, XCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { apiFetch } from '../../lib/api.js';
import { formatCurrency, formatDate, formatTime } from '../../lib/format.js';
import TicketQRModal from '../../components/TicketQRModal.jsx';

export default function BookingsAdminPage() {
  const [bookings, setBookings] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);

  const loadBookings = () => {
    setLoading(true);
    const qs = new URLSearchParams({
      search,
      status,
      page: String(page),
      limit: '8',
    });
    apiFetch(`/api/admin/bookings?${qs.toString()}`)
      .then((d) => {
        setBookings(d.bookings || []);
        setPagination(d.pagination || { page: 1, totalPages: 1, total: 0 });
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBookings();
  }, [search, status, page]);

  const handleCancel = async (id) => {
    await apiFetch(`/api/admin/bookings/${id}/cancel`, { method: 'PATCH' });
    loadBookings();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
          Bookings Management
        </h1>
        <p className="text-sm text-zinc-400">
          Search reservations, inspect digital passes, or cancel bookings.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by ref, customer name, email, or movie..."
            className="w-full rounded-xl border border-white/10 bg-[#12131a] py-2.5 pl-10 pr-4 text-sm text-white focus:border-red-500 focus:outline-none"
          />
        </div>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-white/10 bg-[#12131a] px-4 py-2.5 text-sm text-white focus:border-red-500 focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#12131a]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/10 bg-white/[0.03] text-xs uppercase text-zinc-400">
            <tr>
              <th className="px-4 py-3.5">Booking Ref</th>
              <th className="px-4 py-3.5">Customer</th>
              <th className="px-4 py-3.5">Movie &amp; Showtime</th>
              <th className="px-4 py-3.5">Seats</th>
              <th className="px-4 py-3.5">Total</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-zinc-500">
                  Loading bookings...
                </td>
              </tr>
            ) : bookings.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-zinc-500">
                  No bookings match your filters.
                </td>
              </tr>
            ) : (
              bookings.map((b) => (
                <tr key={b.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3 font-mono text-xs font-bold text-amber-400">
                    {b.bookingRef}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-white">{b.user?.name}</p>
                    <p className="text-xs text-zinc-400">{b.user?.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-white">{b.showtime?.movie?.title}</p>
                    <p className="text-xs text-zinc-400">
                      {b.showtime?.screen?.name} &bull; {formatDate(b.showtime?.startTime)}{' '}
                      {formatTime(b.showtime?.startTime)}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs text-zinc-200">{b.seats.join(', ')}</td>
                  <td className="px-4 py-3 font-semibold text-white">
                    {formatCurrency(b.totalAmount)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        b.status === 'CONFIRMED'
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : 'bg-zinc-700/40 text-zinc-400'
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        onClick={() => setSelectedBooking(b)}
                        className="rounded-lg border border-white/10 p-2 text-zinc-300 hover:bg-white/10 cursor-pointer"
                        title="View Ticket"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      {b.status === 'CONFIRMED' && (
                        <button
                          onClick={() => handleCancel(b.id)}
                          className="rounded-lg border border-red-500/20 p-2 text-red-400 hover:bg-red-500/15 cursor-pointer"
                          title="Cancel Booking"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between text-xs text-zinc-400">
        <span>
          Showing page <strong className="text-white">{pagination.page}</strong> of{' '}
          <strong className="text-white">{pagination.totalPages}</strong> ({pagination.total} total)
        </span>
        <div className="flex gap-2">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#12131a] px-3 py-1.5 text-white disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Prev
          </button>
          <button
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#12131a] px-3 py-1.5 text-white disabled:opacity-40 cursor-pointer"
          >
            Next <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <TicketQRModal booking={selectedBooking} onClose={() => setSelectedBooking(null)} />
    </div>
  );
}

