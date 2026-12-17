import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
    email: z.string().trim().email('Please enter a valid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters').max(100),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
});

export const paymentSchema = z.object({
  cardholderName: z.string().trim().min(2, 'Cardholder name is required'),
  cardNumber: z
    .string()
    .transform((v) => v.replace(/\s+/g, ''))
    .refine((v) => /^\d{16}$/.test(v), 'Enter a valid 16-digit card number'),
  expiry: z
    .string()
    .trim()
    .regex(/^(0[1-9]|1[0-2])\/\d{2}$/, 'Use MM/YY format'),
  cvv: z
    .string()
    .trim()
    .regex(/^\d{3,4}$/, 'CVV must be 3 or 4 digits'),
  email: z.string().trim().email('Enter a valid receipt email'),
});

export const movieFormSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(150),
  synopsis: z.string().trim().min(10, 'Synopsis must be at least 10 characters'),
  genresText: z.string().trim().min(1, 'Enter at least one genre (comma separated)'),
  language: z.string().trim().min(2, 'Language is required'),
  runtime: z.coerce.number().int().min(30, 'Minimum 30 minutes').max(400),
  rating: z.coerce.number().min(0).max(10),
  ageRating: z.string().trim().min(1, 'Age rating is required'),
  releaseDate: z.string().min(1, 'Release date is required'),
  status: z.enum(['NOW_SHOWING', 'COMING_SOON']),
  castText: z.string().trim().min(1, 'Enter at least one cast member (comma separated)'),
  director: z.string().trim().min(2, 'Director is required'),
  posterUrl: z.string().trim().min(1, 'Poster URL or upload is required'),
  backdropUrl: z.string().trim().min(1, 'Backdrop URL is required'),
  trailerUrl: z
    .string()
    .trim()
    .refine(
      (u) => u.startsWith('http://') || u.startsWith('https://'),
      'Trailer URL must start with http:// or https://'
    ),
});

export const screenFormSchema = z.object({
  name: z.string().trim().min(2, 'Screen name is required'),
  screenType: z.enum(['IMAX', 'STANDARD', 'VIP_RECLINER', 'DOLBY_ATMOS']),
  rows: z.coerce.number().int().min(4).max(10),
  cols: z.coerce.number().int().min(4).max(18),
  vipRows: z.array(z.string()),
  basePrice: z.coerce.number().positive('Must be greater than 0'),
  vipPrice: z.coerce.number().positive('Must be greater than 0'),
});

export const showtimeFormSchema = z.object({
  movieId: z.coerce.number().int().positive('Select a movie'),
  screenId: z.coerce.number().int().positive('Select a screen'),
  date: z.string().min(1, 'Select a date'),
  time: z.string().min(1, 'Select a start time'),
  basePrice: z.coerce.number().positive('Base price must be positive'),
  vipPrice: z.coerce.number().positive('VIP price must be positive'),
});

