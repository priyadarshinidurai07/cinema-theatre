import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Lock,
  MapPin,
  ShieldCheck,
  Ticket,
} from 'lucide-react';
import { apiFetch } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { paymentSchema } from '../lib/validators.js';
import {
  formatCurrency,
  formatDate,
  formatScreenType,
  formatTime,
} from '../lib/format.js';
import SeatMap from '../components/SeatMap.jsx';

const SERVICE_FEE_PER_TICKET = 1.5;

export default function BookingPage() {
  const { showtimeId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [showtime, setShowtime] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedSeats, setSelectedSeats] = useState([]);
  const [step, setStep] = useState('SEATS'); // 'SEATS' | 'CHECKOUT' | 'CONFIRMED'
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const [paymentForm, setPaymentForm] = useState({
    cardholderName: user?.name || '',
    cardNumber: '',
    expiry: '',
    cvv: '',
    email: user?.email || '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const fetchShowtime = useCallback(async () => {
    try {
      const data = await apiFetch(`/api/showtimes/${showtimeId}`);
      setShowtime(data.showtime);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [showtimeId]);

  useEffect(() => {
    fetchShowtime();
  }, [fetchShowtime]);

  useEffect(() => {
    if (user) {
      setPaymentForm((prev) => ({
        ...prev,
        cardholderName: prev.cardholderName || user.name || '',
        email: prev.email || user.email || '',
      }));
    }
  }, [user]);

  const vipSet = useMemo(
    () => new Set(showtime?.screen?.vipRows || []),
    [showtime]
  );

  const pricing = useMemo(() => {
    if (!showtime) return { subtotal: 0, serviceFee: 0, total: 0, items: [] };
    let subtotal = 0;
    const items = selectedSeats.map((label) => {
      const isVip = vipSet.has(label[0]);
      const price = isVip ? showtime.vipPrice : showtime.basePrice;
      subtotal += price;
      return { label, isVip, price };
    });
    const serviceFee = selectedSeats.length * SERVICE_FEE_PER_TICKET;
    return {
      subtotal,
      serviceFee,
      total: subtotal + serviceFee,
      items,
    };
  }, [selectedSeats, showtime, vipSet]);

  const toggleSeat = (label) => {
    setError('');
    setSelectedSeats((prev) => {
      if (prev.includes(label)) {
        return prev.filter((s) => s !== label);
      }
      if (prev.length >= 10) {
        setError('Maximum 10 seats can be booked in a single transaction.');
        return prev;
      }
      return [...prev, label].sort();
    });
  };

  const formatCardNumberInput = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const formatExpiryInput = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length <= 2) return digits;
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});

    const parsed = paymentSchema.safeParse(paymentForm);
    if (!parsed.success) {
      const errs = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key && !errs[key]) errs[key] = issue.message;
      }
      setFieldErrors(errs);
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({
          showtimeId: Number(showtimeId),
          seats: selectedSeats,
          payment: parsed.data,
        }),
      });
      setConfirmedBooking(res.booking);
      setStep('CONFIRMED');
    } catch (err) {
      setError(err.message);
      if (err.status === 409) {
        // Refresh seat availability and drop seats that were taken
        await fetchShowtime();
        const taken = new Set(err.data?.takenSeats || []);
        setSelectedSeats((prev) => prev.filter((s) => !taken.has(s)));
        setStep('SEATS');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="h-[460px] rounded-3xl bg-zinc-900 animate-pulse" />
      </div>
    );
  }

  if (!showtime) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h2 className="font-display text-2xl font-bold text-white">Showtime Not Found</h2>
        <p className="mt-2 text-sm text-zinc-400">{error}</p>
        <Link
          to="/showtimes"
          className="mt-6 inline-block rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Browse Showtimes
        </Link>
      </div>
    );
  }

  if (step === 'CONFIRMED' && confirmedBooking) {
    const qrPayload = JSON.stringify({
      ref: confirmedBooking.bookingRef,
      movie: confirmedBooking.showtime?.movie?.title,
      screen: confirmedBooking.showtime?.screen?.name,
      start: confirmedBooking.showtime?.startTime,
      seats: confirmedBooking.seats,
    });

    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="overflow-hidden rounded-3xl border border-emerald-500/30 bg-[#12131a] shadow-2xl"
        >
          <div className="bg-gradient-to-r from-emerald-500/20 via-[#151822] to-[#12131a] p-6 sm:p-8 border-b border-dashed border-white/15">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                  Booking Confirmed
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                  Your Seats Are Reserved!
                </h1>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 p-6 sm:p-8 md:grid-cols-3 items-center">
            <div className="md:col-span-2 space-y-4">
              <div>
                <p className="text-xs uppercase tracking-wider text-zinc-500">Movie</p>
                <h2 className="font-display text-2xl font-bold text-white">
                  {confirmedBooking.showtime?.movie?.title}
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-zinc-500">Screen</p>
                  <p className="font-semibold text-zinc-100">
                    {confirmedBooking.showtime?.screen?.name}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500">Date &amp; Time</p>
                  <p className="font-semibold text-zinc-100">
                    {formatDate(confirmedBooking.showtime?.startTime)} &bull;{' '}
                    {formatTime(confirmedBooking.showtime?.startTime)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500">Seats ({confirmedBooking.ticketCount})</p>
                  <p className="font-bold text-amber-400">
                    {confirmedBooking.seats.join(', ')}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500">Total Paid</p>
                  <p className="font-bold text-white">
                    {formatCurrency(confirmedBooking.totalAmount)}
                  </p>
                </div>
              </div>

              <div className="pt-4 flex flex-wrap gap-3">
                <Link
                  to="/profile"
                  className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-500 transition"
                >
                  <Ticket className="h-4 w-4" />
                  View My Bookings
                </Link>
                <Link
                  to="/movies"
                  className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-zinc-200 hover:bg-white/10 transition"
                >
                  Browse More Movies
                </Link>
              </div>
            </div>

            {/* QR Code Ticket Stub */}
            <div className="flex flex-col items-center rounded-2xl border border-white/10 bg-[#0c0d12] p-5 text-center">
              <div className="rounded-xl bg-white p-3">
                <QRCodeSVG value={qrPayload} size={136} level="M" />
              </div>
              <p className="mt-3 text-[11px] uppercase tracking-widest text-zinc-500">
                Booking Ref
              </p>
              <p className="mt-0.5 font-mono text-sm font-bold text-amber-400">
                {confirmedBooking.bookingRef}
              </p>
              <p className="mt-1 text-[11px] text-zinc-500">
                Scan at theatre entry
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 min-h-screen">
      {/* Top bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <button
          onClick={() => (step === 'CHECKOUT' ? setStep('SEATS') : navigate(-1))}
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-400 hover:text-white cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          {step === 'CHECKOUT' ? 'Back to Seat Map' : 'Back to Showtimes'}
        </button>

        <div className="flex items-center gap-3 text-xs font-semibold">
          <span className={step === 'SEATS' ? 'text-red-400' : 'text-zinc-500'}>
            1. Select Seats
          </span>
          <span className="text-zinc-600">/</span>
          <span className={step === 'CHECKOUT' ? 'text-red-400' : 'text-zinc-500'}>
            2. Checkout
          </span>
          <span className="text-zinc-600">/</span>
          <span className="text-zinc-500">3. E-Ticket</span>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200">
          <AlertCircle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left Main Area */}
        <div className="lg:col-span-2">
          {step === 'SEATS' ? (
            <div className="rounded-3xl border border-white/10 bg-[#12131a] p-5 sm:p-8">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <h1 className="font-display text-2xl font-extrabold text-white">
                    Choose Your Seats
                  </h1>
                  <p className="mt-1 text-xs text-zinc-400">
                    {showtime.screen.name} ({formatScreenType(showtime.screen.screenType)}) &bull; VIP Rows:{' '}
                    <span className="text-amber-400 font-semibold">
                      {showtime.screen.vipRows.join(', ') || 'None'}
                    </span>
                  </p>
                </div>
                <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-zinc-300 border border-white/10">
                  Max 10 seats
                </span>
              </div>

              <SeatMap
                rows={showtime.screen.rows}
                cols={showtime.screen.cols}
                vipRows={showtime.screen.vipRows}
                bookedSeats={showtime.bookedSeats}
                selectedSeats={selectedSeats}
                basePrice={showtime.basePrice}
                vipPrice={showtime.vipPrice}
                onToggleSeat={toggleSeat}
              />
            </div>
          ) : (
            <form
              id="checkout-form"
              onSubmit={handleCheckoutSubmit}
              className="rounded-3xl border border-white/10 bg-[#12131a] p-6 sm:p-8 space-y-6"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <h2 className="font-display text-2xl font-extrabold text-white">
                    Mock Payment Details
                  </h2>
                  <p className="mt-1 text-xs text-zinc-400">
                    Simulated checkout for CineMax demo — no real charge is processed.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400 border border-emerald-500/25">
                  <Lock className="h-3.5 w-3.5" />
                  Demo Secure
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Cardholder Name
                  </label>
                  <input
                    type="text"
                    value={paymentForm.cardholderName}
                    onChange={(e) =>
                      setPaymentForm((p) => ({ ...p, cardholderName: e.target.value }))
                    }
                    placeholder="Alex Rivera"
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white focus:border-red-500 focus:outline-none"
                  />
                  {fieldErrors.cardholderName && (
                    <p className="mt-1 text-xs text-red-400">{fieldErrors.cardholderName}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Card Number
                  </label>
                  <div className="relative">
                    <CreditCard className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                    <input
                      type="text"
                      value={paymentForm.cardNumber}
                      onChange={(e) =>
                        setPaymentForm((p) => ({
                          ...p,
                          cardNumber: formatCardNumberInput(e.target.value),
                        }))
                      }
                      placeholder="4242 4242 4242 4242"
                      className="w-full rounded-xl border border-white/10 bg-white/5 pl-10 pr-4 py-2.5 font-mono text-sm text-white focus:border-red-500 focus:outline-none"
                    />
                  </div>
                  {fieldErrors.cardNumber && (
                    <p className="mt-1 text-xs text-red-400">{fieldErrors.cardNumber}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Expiry (MM/YY)
                  </label>
                  <input
                    type="text"
                    value={paymentForm.expiry}
                    onChange={(e) =>
                      setPaymentForm((p) => ({
                        ...p,
                        expiry: formatExpiryInput(e.target.value),
                      }))
                    }
                    placeholder="08/29"
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 font-mono text-sm text-white focus:border-red-500 focus:outline-none"
                  />
                  {fieldErrors.expiry && (
                    <p className="mt-1 text-xs text-red-400">{fieldErrors.expiry}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                    CVV
                  </label>
                  <input
                    type="password"
                    maxLength={4}
                    value={paymentForm.cvv}
                    onChange={(e) =>
                      setPaymentForm((p) => ({
                        ...p,
                        cvv: e.target.value.replace(/\D/g, '').slice(0, 4),
                      }))
                    }
                    placeholder="123"
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 font-mono text-sm text-white focus:border-red-500 focus:outline-none"
                  />
                  {fieldErrors.cvv && (
                    <p className="mt-1 text-xs text-red-400">{fieldErrors.cvv}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Receipt Email
                  </label>
                  <input
                    type="email"
                    value={paymentForm.email}
                    onChange={(e) =>
                      setPaymentForm((p) => ({ ...p, email: e.target.value }))
                    }
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white focus:border-red-500 focus:outline-none"
                  />
                  {fieldErrors.email && (
                    <p className="mt-1 text-xs text-red-400">{fieldErrors.email}</p>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-amber-400/20 bg-amber-500/5 p-3.5 text-xs text-amber-200/90 flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 text-amber-400 shrink-0" />
                <span>
                  Tip: Use any 16 digits such as <span className="font-mono font-bold">4242 4242 4242 4242</span> to complete your mock booking.
                </span>
              </div>
            </form>
          )}
        </div>

        {/* Right Summary Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 rounded-3xl border border-white/10 bg-[#12131a] p-6 space-y-5">
            <div className="flex gap-4">
              <img
                src={showtime.movie.posterUrl}
                alt={showtime.movie.title}
                className="h-24 w-16 rounded-xl object-cover border border-white/10 shrink-0"
              />
              <div>
                <h3 className="font-display text-lg font-bold text-white leading-snug">
                  {showtime.movie.title}
                </h3>
                <p className="mt-1 text-xs text-zinc-400">
                  {showtime.movie.ageRating} &bull; {showtime.movie.language}
                </p>
                <div className="mt-2 space-y-1 text-xs text-zinc-300">
                  <p className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-red-400" />
                    {showtime.screen.name}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-red-400" />
                    {formatDate(showtime.startTime)}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-red-400" />
                    {formatTime(showtime.startTime)}
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-white/10 pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                Selected Seats ({selectedSeats.length})
              </p>
              {selectedSeats.length === 0 ? (
                <p className="text-sm text-zinc-500 italic">
                  Tap seats on the map to begin.
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {pricing.items.map((item) => (
                    <span
                      key={item.label}
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold border ${
                        item.isVip
                          ? 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                          : 'bg-red-600/15 border-red-500/40 text-red-300'
                      }`}
                    >
                      {item.label} ({formatCurrency(item.price)})
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-white/10 pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-zinc-400">
                <span>Tickets Subtotal</span>
                <span className="text-zinc-200">{formatCurrency(pricing.subtotal)}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Booking Fee ({selectedSeats.length} &times; $1.50)</span>
                <span className="text-zinc-200">{formatCurrency(pricing.serviceFee)}</span>
              </div>
              <div className="flex justify-between border-t border-white/10 pt-3 text-base font-extrabold text-white">
                <span>Total</span>
                <span className="text-amber-400">{formatCurrency(pricing.total)}</span>
              </div>
            </div>

            {step === 'SEATS' ? (
              <button
                type="button"
                disabled={selectedSeats.length === 0}
                onClick={() => setStep('CHECKOUT')}
                className="w-full rounded-xl bg-red-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-600/30 hover:bg-red-500 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
              >
                Proceed to Checkout
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                disabled={submitting}
                className="w-full rounded-xl bg-red-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-600/30 hover:bg-red-500 disabled:opacity-50 transition cursor-pointer"
              >
                {submitting
                  ? 'Confirming Reservation...'
                  : `Pay ${formatCurrency(pricing.total)} & Confirm`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

