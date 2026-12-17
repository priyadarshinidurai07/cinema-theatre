import { QRCodeSVG } from 'qrcode.react';
import { X, MapPin, Calendar, Clock, Armchair, CheckCircle2 } from 'lucide-react';
import { formatCurrency, formatDate, formatTime } from '../lib/format.js';

export default function TicketQRModal({ booking, onClose }) {
  if (!booking) return null;

  const qrPayload = JSON.stringify({
    ref: booking.bookingRef,
    movie: booking.showtime?.movie?.title,
    screen: booking.showtime?.screen?.name,
    start: booking.showtime?.startTime,
    seats: booking.seats,
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/15 bg-[#12131a] shadow-2xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-10 rounded-full bg-black/50 p-2 text-zinc-300 hover:bg-white/10 hover:text-white cursor-pointer"
          aria-label="Close ticket"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Ticket Top */}
        <div className="bg-gradient-to-br from-red-600/25 via-[#171822] to-[#12131a] p-6 pb-5 border-b border-dashed border-white/15">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-400">
            <CheckCircle2 className="h-4 w-4" />
            CineMax Digital Pass
          </div>
          <h3 className="mt-2 font-display text-2xl font-extrabold text-white">
            {booking.showtime?.movie?.title}
          </h3>
          <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-zinc-300">
            <div className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-red-400" />
              <span>{booking.showtime?.screen?.name}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-red-400" />
              <span>{formatDate(booking.showtime?.startTime)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-red-400" />
              <span>{formatTime(booking.showtime?.startTime)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Armchair className="h-3.5 w-3.5 text-amber-400" />
              <span className="font-semibold text-white">{booking.seats.join(', ')}</span>
            </div>
          </div>
        </div>

        {/* QR Section */}
        <div className="flex flex-col items-center p-6 text-center">
          <div className="rounded-2xl bg-white p-3.5 shadow-lg">
            <QRCodeSVG value={qrPayload} size={156} level="M" />
          </div>
          <p className="mt-4 text-xs uppercase tracking-widest text-zinc-500">
            Booking Reference
          </p>
          <p className="mt-1 font-mono text-lg font-bold tracking-wider text-amber-400">
            {booking.bookingRef}
          </p>
          <p className="mt-2 text-xs text-zinc-400">
            Total Paid: <span className="font-semibold text-white">{formatCurrency(booking.totalAmount)}</span> &bull; Card •••• {booking.paymentLast4}
          </p>
        </div>
      </div>
    </div>
  );
}

