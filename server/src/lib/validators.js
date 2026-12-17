import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(100, 'Password is too long'),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
});

export const movieSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(150),
  synopsis: z.string().trim().min(10, 'Synopsis must be at least 10 characters').max(2000),
  genres: z
    .array(z.string().trim().min(1))
    .min(1, 'Select at least one genre')
    .max(6),
  language: z.string().trim().min(2, 'Language is required').max(40),
  runtime: z.coerce
    .number()
    .int()
    .min(30, 'Runtime must be at least 30 minutes')
    .max(400, 'Runtime cannot exceed 400 minutes'),
  rating: z.coerce
    .number()
    .min(0, 'Rating must be between 0 and 10')
    .max(10, 'Rating must be between 0 and 10'),
  ageRating: z.string().trim().min(1).max(15).default('PG-13'),
  releaseDate: z.string().refine((val) => !Number.isNaN(Date.parse(val)), {
    message: 'Invalid release date',
  }),
  status: z.enum(['NOW_SHOWING', 'COMING_SOON']),
  cast: z.array(z.string().trim().min(1)).min(1, 'Add at least one cast member').max(15),
  director: z.string().trim().min(2, 'Director is required').max(100),
  posterUrl: z.string().trim().min(1, 'Poster URL is required'),
  backdropUrl: z.string().trim().min(1, 'Backdrop URL is required'),
  trailerUrl: z
    .string()
    .trim()
    .min(1, 'Trailer URL is required')
    .refine(
      (url) => url.startsWith('http://') || url.startsWith('https://'),
      'Trailer URL must be a valid HTTP/HTTPS URL'
    ),
});

export const screenSchema = z.object({
  name: z.string().trim().min(2, 'Screen name is required').max(60),
  screenType: z.enum(['IMAX', 'STANDARD', 'VIP_RECLINER', 'DOLBY_ATMOS']),
  rows: z.coerce.number().int().min(4, 'Minimum 4 rows').max(10, 'Maximum 10 rows (A-J)'),
  cols: z.coerce.number().int().min(4, 'Minimum 4 seats per row').max(18, 'Maximum 18 seats per row'),
  vipRows: z.array(z.string().regex(/^[A-J]$/)).default([]),
  basePrice: z.coerce.number().positive('Base price must be positive').max(500),
  vipPrice: z.coerce.number().positive('VIP price must be positive').max(500),
});

export const showtimeSchema = z.object({
  movieId: z.coerce.number().int().positive('Movie is required'),
  screenId: z.coerce.number().int().positive('Screen is required'),
  startTime: z.string().refine((val) => !Number.isNaN(Date.parse(val)), {
    message: 'Invalid start date/time',
  }),
  basePrice: z.coerce.number().positive('Base price must be positive').max(500).optional(),
  vipPrice: z.coerce.number().positive('VIP price must be positive').max(500).optional(),
});

export const createBookingSchema = z.object({
  showtimeId: z.coerce.number().int().positive('Showtime ID is required'),
  seats: z
    .array(z.string().regex(/^[A-J](?:[1-9]|1[0-8])$/, 'Invalid seat label'))
    .min(1, 'Select at least 1 seat')
    .max(10, 'Maximum 10 seats per booking'),
  payment: z.object({
    cardholderName: z.string().trim().min(2, 'Cardholder name is required').max(80),
    cardNumber: z
      .string()
      .transform((v) => v.replace(/\s+/g, ''))
      .refine((v) => /^\d{16}$/.test(v), 'Card number must be 16 digits'),
    expiry: z
      .string()
      .trim()
      .regex(/^(0[1-9]|1[0-2])\/\d{2}$/, 'Expiry must be in MM/YY format'),
    cvv: z
      .string()
      .trim()
      .regex(/^\d{3,4}$/, 'CVV must be 3 or 4 digits'),
    email: z.string().trim().email('Valid receipt email is required'),
  }),
});

export const adminUserUpdateSchema = z.object({
  role: z.enum(['USER', 'ADMIN']).optional(),
  isActive: z.boolean().optional(),
});

