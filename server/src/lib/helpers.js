import crypto from 'crypto';

export const ROW_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
export const SERVICE_FEE_PER_TICKET = 1.5;
export const CLEANING_BUFFER_MINUTES = 15;

export function safeJsonParse(value, fallback = []) {
  if (Array.isArray(value)) return value;
  if (typeof value !== 'string') return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function serializeMovie(movie) {
  if (!movie) return null;
  return {
    ...movie,
    genres: safeJsonParse(movie.genres, []),
    cast: safeJsonParse(movie.cast, []),
  };
}

export function serializeScreen(screen) {
  if (!screen) return null;
  return {
    ...screen,
    vipRows: safeJsonParse(screen.vipRows, []),
  };
}

export function serializeBooking(booking) {
  if (!booking) return null;
  return {
    ...booking,
    seats: safeJsonParse(booking.seats, []),
    showtime: booking.showtime
      ? {
          ...booking.showtime,
          movie: booking.showtime.movie ? serializeMovie(booking.showtime.movie) : undefined,
          screen: booking.showtime.screen ? serializeScreen(booking.showtime.screen) : undefined,
        }
      : undefined,
  };
}

export function generateBookingRef() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `CMX-${y}${m}${d}-${rand}`;
}

export function getValidSeatLabels(rows, cols) {
  const valid = new Set();
  for (let r = 0; r < rows; r++) {
    const letter = ROW_LETTERS[r];
    if (!letter) break;
    for (let c = 1; c <= cols; c++) {
      valid.add(`${letter}${c}`);
    }
  }
  return valid;
}

export function roundCurrency(amount) {
  return Math.round(amount * 100) / 100;
}

