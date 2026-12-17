import express from 'express';
import { prisma } from '../lib/prisma.js';
import { createBookingSchema } from '../lib/validators.js';
import {
  SERVICE_FEE_PER_TICKET,
  generateBookingRef,
  getValidSeatLabels,
  roundCurrency,
  safeJsonParse,
  serializeBooking,
} from '../lib/helpers.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAuth);

router.post('/', async (req, res, next) => {
  try {
    const parsed = createBookingSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid booking payload',
        issues: parsed.error.issues,
      });
    }

    const { showtimeId, seats: rawSeats, payment } = parsed.data;
    const uniqueSeats = Array.from(new Set(rawSeats)).sort();

    const created = await prisma.$transaction(async (tx) => {
      const showtime = await tx.showtime.findUnique({
        where: { id: showtimeId },
        include: { screen: true, movie: true },
      });

      if (!showtime) {
        const err = new Error('Showtime not found');
        err.status = 404;
        throw err;
      }

      if (new Date(showtime.startTime) <= new Date()) {
        const err = new Error('This showtime has already started or ended');
        err.status = 400;
        throw err;
      }

      const validLabels = getValidSeatLabels(showtime.screen.rows, showtime.screen.cols);
      const invalidSeats = uniqueSeats.filter((s) => !validLabels.has(s));
      if (invalidSeats.length > 0) {
        const err = new Error(`Invalid seat selection for this screen: ${invalidSeats.join(', ')}`);
        err.status = 400;
        throw err;
      }

      const existingBooked = await tx.bookedSeat.findMany({
        where: {
          showtimeId,
          seatLabel: { in: uniqueSeats },
        },
        select: { seatLabel: true },
      });

      if (existingBooked.length > 0) {
        const taken = existingBooked.map((s) => s.seatLabel);
        const err = new Error(`Seat(s) already booked: ${taken.join(', ')}. Please select different seats.`);
        err.status = 409;
        err.takenSeats = taken;
        throw err;
      }

      const vipRows = new Set(safeJsonParse(showtime.screen.vipRows, []));
      let subtotal = 0;
      const seatItems = uniqueSeats.map((seatLabel) => {
        const rowLetter = seatLabel[0];
        const isVip = vipRows.has(rowLetter);
        const price = isVip ? showtime.vipPrice : showtime.basePrice;
        subtotal += price;
        return { seatLabel, isVip, price };
      });

      subtotal = roundCurrency(subtotal);
      const serviceFee = roundCurrency(uniqueSeats.length * SERVICE_FEE_PER_TICKET);
      const totalAmount = roundCurrency(subtotal + serviceFee);
      const bookingRef = generateBookingRef();
      const paymentLast4 = payment.cardNumber.slice(-4);

      const booking = await tx.booking.create({
        data: {
          bookingRef,
          userId: req.user.id,
          showtimeId,
          seats: JSON.stringify(uniqueSeats),
          ticketCount: uniqueSeats.length,
          subtotal,
          serviceFee,
          totalAmount,
          status: 'CONFIRMED',
          paymentLast4,
          bookedSeats: {
            create: seatItems.map((item) => ({
              showtimeId,
              seatLabel: item.seatLabel,
              isVip: item.isVip,
              price: item.price,
            })),
          },
        },
        include: {
          showtime: {
            include: {
              movie: true,
              screen: true,
            },
          },
        },
      });

      return booking;
    });

    res.status(201).json({ booking: serializeBooking(created) });
  } catch (err) {
    if (err.code === 'P2002') {
      return res.status(409).json({
        error: 'One or more selected seats were just booked by another guest. Please refresh and choose again.',
      });
    }
    if (err.status) {
      return res.status(err.status).json({ error: err.message, takenSeats: err.takenSeats });
    }
    next(err);
  }
});

router.get('/my', async (req, res, next) => {
  try {
    const bookings = await prisma.booking.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        showtime: {
          include: {
            movie: true,
            screen: true,
          },
        },
      },
    });

    res.json({ bookings: bookings.map(serializeBooking) });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/cancel', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid booking ID' });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id },
        include: { showtime: true },
      });

      if (!booking || booking.userId !== req.user.id) {
        const err = new Error('Booking not found');
        err.status = 404;
        throw err;
      }

      if (booking.status === 'CANCELLED') {
        const err = new Error('Booking is already cancelled');
        err.status = 400;
        throw err;
      }

      if (new Date(booking.showtime.startTime) <= new Date()) {
        const err = new Error('Past or ongoing showtimes cannot be cancelled');
        err.status = 400;
        throw err;
      }

      await tx.bookedSeat.deleteMany({ where: { bookingId: id } });

      return tx.booking.update({
        where: { id },
        data: { status: 'CANCELLED' },
        include: {
          showtime: {
            include: { movie: true, screen: true },
          },
        },
      });
    });

    res.json({ booking: serializeBooking(updated) });
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ error: err.message });
    }
    next(err);
  }
});

export default router;

