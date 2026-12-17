import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  MapPin,
  QrCode,
  Ticket,
  User,
  XCircle,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { apiFetch } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { profileSchema } from '../lib/validators.js';
import { formatCurrency, formatDate, formatTime } from '../lib/format.js';
import TicketQRModal from '../components/TicketQRModal.jsx';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [activeTab, setActiveTab] = useState('UPCOMING'); // 'UPCOMING' | 'HISTORY'
  const [qrBooking, setQrBooking] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);
  const [bookingMsg, setBookingMsg] = useState('');

  const loadBookings = () => {
    setLoadingBookings(true);
    apiFetch('/api/bookings/my')
      .then((d) => setBookings(d.bookings || []))
      .catch(() => setBookings([]))
      .finally(() => setLoadingBookings(false));
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    setProfileErr('');
    const parsed = profileSchema.safeParse({ name });
    if (!parsed.success) {
      setProfileErr(parsed.error.issues[0]?.message || 'Invalid name');
      return;
    }
    setSavingProfile(true);
    try {
      await updateProfile(parsed.data);
      setProfileMsg('Profile updated successfully.');
    } catch (err) {
      setProfileErr(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    setCancellingId(bookingId);
    setBookingMsg('');
    try {
      const res = await apiFetch(`/api/bookings/${bookingId}/cancel`, {
        method: 'PATCH',
      });
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? res.booking : b))
      );
      setBookingMsg('Booking cancelled and seats have been released.');
    } catch (err) {
      setBookingMsg(err.message);
    } finally {
      setCancellingId(null);
    }
  };

  const now = new Date();
  const upcoming = bookings.filter(
    (b) => b.status === 'CONFIRMED' && new Date(b.showtime?.startTime) > now
  );
  const history = bookings.filter(
    (b) => b.status === 'CANCELLED' || new Date(b.showtime?.startTime) <= now
  );

  const displayed = activeTab === 'UPCOMING' ? upcoming : history;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 min-h-screen">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Profile Card */}
        <div className="lg:col-span-1">
          <div className="rounded-3xl border border-white/10 bg-[#12131a] p-6">
            <div className="flex items-center gap-3.5 border-b border-white/10 pb-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-600/20 text-red-400 font-display text-xl font-extrabold border border-red-500/30">
                {user?.name?.[0]?.toUpperCase() || <User className="h-5 w-5" />}
              </div>
              <div className="min-w-0">
                <h1 className="font-display text-xl font-bold text-white truncate">
                  {user?.name}
                </h1>
                <p className="text-xs text-zinc-400 truncate">{user?.email}</p>
                <span className="mt-1 inline-block rounded bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-400">
                  {user?.role}
                </span>
              </div>
            </div>

            <form onSubmit={handleProfileSave} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Display Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm text-white focus:border-red-500 focus:outline-none"
                />
              </div>

              {profileErr && (
                <p className="flex items-center gap-1.5 text-xs text-red-400">
                  <AlertCircle className="h-3.5 w-3.5" /> {profileErr}
                </p>
              )}
              {profileMsg && (
                <p className="flex items-center gap-1.5 text-xs text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" /> {profileMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={savingProfile}
                className="w-full rounded-xl bg-white/10 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-white/20 transition cursor-pointer"
              >
                {savingProfile ? 'Saving...' : 'Update Profile'}
              </button>
            </form>
          </div>
        </div>

        {/* Bookings History */}
        <div className="lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-white">
                My Bookings
              </h2>
              <p className="text-xs text-zinc-400">
                View your digital passes or cancel upcoming reservations.
              </p>
            </div>

            <div className="flex rounded-xl border border-white/10 bg-[#12131a] p-1">
              <button
                onClick={() => setActiveTab('UPCOMING')}
                className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  activeTab === 'UPCOMING'
                    ? 'bg-red-600 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Upcoming ({upcoming.length})
              </button>
              <button
                onClick={() => setActiveTab('HISTORY')}
                className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  activeTab === 'HISTORY'
                    ? 'bg-red-600 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Past &amp; Cancelled ({history.length})
              </button>
            </div>
          </div>

          {bookingMsg && (
            <div className="mb-4 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-xs text-amber-200">
              {bookingMsg}
            </div>
          )}

          {loadingBookings ? (
            <div className="space-y-4">
              {[1, 2].map((n) => (
                <div key={n} className="h-36 rounded-2xl bg-zinc-900 animate-pulse" />
              ))}
            </div>
          ) : displayed.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-white/10 bg-[#12131a] py-16 text-center">
              <Ticket className="h-10 w-10 text-zinc-600" />
              <h3 className="mt-3 font-display text-lg font-bold text-white">
                {activeTab === 'UPCOMING'
                  ? 'No upcoming bookings'
                  : 'No past or cancelled bookings'}
              </h3>
              <Link
                to="/showtimes"
                className="mt-4 rounded-xl bg-red-600 px-5 py-2 text-xs font-bold text-white hover:bg-red-500"
              >
                Book a Movie
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {displayed.map((b) => {
                const isUpcomingConfirmed =
                  b.status === 'CONFIRMED' &&
                  new Date(b.showtime?.startTime) > now;

                return (
                  <div
                    key={b.id}
                    className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#12131a] p-5 sm:flex-row sm:items-center"
                  >
                    <img
                      src={b.showtime?.movie?.posterUrl}
                      alt={b.showtime?.movie?.title}
                      className="h-28 w-20 rounded-xl object-cover border border-white/10 shrink-0"
                    />

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            b.status === 'CONFIRMED'
                              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                              : 'bg-zinc-700/40 text-zinc-400 border border-white/10'
                          }`}
                        >
                          {b.status}
                        </span>
                        <span className="font-mono text-xs text-amber-400 font-semibold">
                          {b.bookingRef}
                        </span>
                      </div>

                      <h3 className="mt-1.5 font-display text-lg font-bold text-white truncate">
                        {b.showtime?.movie?.title}
                      </h3>

                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-400">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-red-400" />
                          {b.showtime?.screen?.name}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-red-400" />
                          {formatDate(b.showtime?.startTime)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-red-400" />
                          {formatTime(b.showtime?.startTime)}
                        </span>
                      </div>

                      <p className="mt-2 text-xs text-zinc-300">
                        Seats: <span className="font-bold text-white">{b.seats.join(', ')}</span> &bull; Paid:{' '}
                        <span className="font-bold text-amber-400">
                          {formatCurrency(b.totalAmount)}
                        </span>
                      </p>
                    </div>

                    <div className="flex sm:flex-col gap-2 shrink-0">
                      {b.status === 'CONFIRMED' && (
                        <button
                          onClick={() => setQrBooking(b)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/20 transition cursor-pointer"
                        >
                          <QrCode className="h-3.5 w-3.5" />
                          E-Ticket
                        </button>
                      )}
                      {isUpcomingConfirmed && (
                        <button
                          disabled={cancellingId === b.id}
                          onClick={() => handleCancelBooking(b.id)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-xs font-semibold text-red-400 hover:bg-red-500/20 disabled:opacity-50 transition cursor-pointer"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          {cancellingId === b.id ? 'Cancelling...' : 'Cancel'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <TicketQRModal booking={qrBooking} onClose={() => setQrBooking(null)} />
    </div>
  );
}

