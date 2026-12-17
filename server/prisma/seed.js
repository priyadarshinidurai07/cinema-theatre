import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SEED_ASSETS_DIR = path.resolve(__dirname, '../uploads/seed');

function createPosterSvg({ slug, title, subtitle, genres, accent, accent2, rating, year }) {
  const safeTitle = title.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const words = safeTitle.split(' ');
  const line1 = words.slice(0, Math.ceil(words.length / 2)).join(' ');
  const line2 = words.slice(Math.ceil(words.length / 2)).join(' ');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 900" width="600" height="900">
  <defs>
    <linearGradient id="bg-${slug}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#07080d"/>
      <stop offset="50%" stop-color="${accent2}"/>
      <stop offset="100%" stop-color="#050508"/>
    </linearGradient>
    <radialGradient id="glow-${slug}" cx="50%" cy="38%" r="48%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.55"/>
      <stop offset="70%" stop-color="${accent}" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="fade-${slug}" x1="0%" y1="45%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#06070b" stop-opacity="0"/>
      <stop offset="65%" stop-color="#06070b" stop-opacity="0.88"/>
      <stop offset="100%" stop-color="#06070b" stop-opacity="1"/>
    </linearGradient>
  </defs>
  <rect width="600" height="900" fill="url(#bg-${slug})"/>
  <rect width="600" height="900" fill="url(#glow-${slug})"/>
  <circle cx="300" cy="330" r="175" fill="none" stroke="${accent}" stroke-opacity="0.35" stroke-width="2"/>
  <circle cx="300" cy="330" r="130" fill="none" stroke="#ffffff" stroke-opacity="0.12" stroke-width="1" stroke-dasharray="6 8"/>
  <circle cx="300" cy="330" r="76" fill="${accent}" fill-opacity="0.18"/>
  <path d="M120 620 L300 220 L480 620 Z" fill="${accent}" fill-opacity="0.08" stroke="${accent}" stroke-opacity="0.25" stroke-width="1.5"/>
  <rect width="600" height="900" fill="url(#fade-${slug})"/>
  <rect x="34" y="34" width="96" height="32" rx="16" fill="#000000" fill-opacity="0.65" stroke="${accent}" stroke-opacity="0.6"/>
  <text x="82" y="55" text-anchor="middle" fill="#f5c518" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="700">★ ${rating}</text>
  <text x="560" y="56" text-anchor="end" fill="#a1a1aa" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="600" letter-spacing="3">${year}</text>
  <text x="300" y="655" text-anchor="middle" fill="${accent}" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" letter-spacing="5">${subtitle.toUpperCase()}</text>
  <text x="300" y="720" text-anchor="middle" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="44" font-weight="800" letter-spacing="1">${line1.toUpperCase()}</text>
  ${line2 ? `<text x="300" y="770" text-anchor="middle" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="44" font-weight="800" letter-spacing="1">${line2.toUpperCase()}</text>` : ''}
  <text x="300" y="830" text-anchor="middle" fill="#a1a1aa" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="500" letter-spacing="2">${genres.join('  •  ').toUpperCase()}</text>
  <rect x="240" y="858" width="120" height="3" rx="1.5" fill="${accent}"/>
</svg>`;
}

function createBackdropSvg({ slug, title, accent, accent2 }) {
  const safeTitle = title.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900">
  <defs>
    <linearGradient id="bbg-${slug}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#05060a"/>
      <stop offset="45%" stop-color="${accent2}"/>
      <stop offset="100%" stop-color="#090a10"/>
    </linearGradient>
    <radialGradient id="bglow-${slug}" cx="70%" cy="40%" r="55%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.5"/>
      <stop offset="60%" stop-color="${accent}" stop-opacity="0.1"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="bleft-${slug}" x1="0%" y1="0%" x2="70%" y2="0%">
      <stop offset="0%" stop-color="#09090b" stop-opacity="0.96"/>
      <stop offset="100%" stop-color="#09090b" stop-opacity="0.1"/>
    </linearGradient>
  </defs>
  <rect width="1600" height="900" fill="url(#bbg-${slug})"/>
  <rect width="1600" height="900" fill="url(#bglow-${slug})"/>
  <circle cx="1120" cy="390" r="310" fill="none" stroke="${accent}" stroke-opacity="0.28" stroke-width="2"/>
  <circle cx="1120" cy="390" r="220" fill="none" stroke="#ffffff" stroke-opacity="0.1" stroke-width="1.5" stroke-dasharray="10 12"/>
  <circle cx="1120" cy="390" r="120" fill="${accent}" fill-opacity="0.16"/>
  <path d="M680 900 L1120 180 L1560 900 Z" fill="${accent}" fill-opacity="0.06"/>
  <rect width="1600" height="900" fill="url(#bleft-${slug})"/>
  <text x="1480" y="845" text-anchor="end" fill="#ffffff" fill-opacity="0.07" font-family="system-ui, sans-serif" font-size="96" font-weight="900" letter-spacing="8">${safeTitle.toUpperCase()}</text>
</svg>`;
}

const MOVIES_SEED = [
  {
    slug: 'solar-eclipse',
    title: 'Solar Eclipse: Horizon Zero',
    subtitle: 'An IMAX Odyssey',
    synopsis:
      'When a rogue magnetar approaches the outer solar system, an estranged astrophysicist and a deep-space salvage crew race to ignite an orbital shield before Earth falls into permanent twilight.',
    genres: ['Sci-Fi', 'Adventure', 'Thriller'],
    language: 'English',
    runtime: 148,
    rating: 8.9,
    ageRating: 'PG-13',
    releaseDate: '2026-11-20',
    status: 'NOW_SHOWING',
    cast: ['Cillian Vance', 'Zendaya Reyes', 'Oscar Thorne', 'Rebecca Liu'],
    director: 'Denis Laurent',
    trailerUrl: 'https://www.youtube.com/watch?v=zSWdZVtXT7E',
    accent: '#e50914',
    accent2: '#1f1018',
    year: '2026',
  },
  {
    slug: 'velvet-noir',
    title: 'Velvet Noir',
    subtitle: 'Every Shadow Keeps A Secret',
    synopsis:
      'In rain-slicked 1978 Vienna, a jazz trumpeter witnesses an impossible heist inside the Grand Opera House and becomes the sole target of a syndicate that does not officially exist.',
    genres: ['Crime', 'Mystery', 'Drama'],
    language: 'English',
    runtime: 126,
    rating: 8.5,
    ageRating: 'R',
    releaseDate: '2026-12-01',
    status: 'NOW_SHOWING',
    cast: ['Julian Mercer', 'Ana de Armas', 'Mads Lindqvist'],
    director: 'Clara Nolan',
    trailerUrl: 'https://www.youtube.com/watch?v=mqqft2x_Aa4',
    accent: '#f5c518',
    accent2: '#1a150b',
    year: '2026',
  },
  {
    slug: 'crimson-drift',
    title: 'Crimson Drift',
    subtitle: 'Speed Has No Mercy',
    synopsis:
      'An underground midnight racing champion is forced back behind the wheel for one final transcontinental circuit across Tokyo and Kyoto to clear her brother from a cartel debt.',
    genres: ['Action', 'Thriller'],
    language: 'Japanese',
    runtime: 119,
    rating: 8.2,
    ageRating: 'PG-13',
    releaseDate: '2026-12-04',
    status: 'NOW_SHOWING',
    cast: ['Kenji Sato', 'Haruka Mori', 'Ryo Takahashi'],
    director: 'Hiroshi Kurosawa',
    trailerUrl: 'https://www.youtube.com/watch?v=YoHD9XEInc0',
    accent: '#ef4444',
    accent2: '#230b10',
    year: '2026',
  },
  {
    slug: 'the-clockmakers-atlas',
    title: "The Clockmaker's Atlas",
    subtitle: 'Time Remembers Everything',
    synopsis:
      'Inside a hidden Prague workshop, a young apprentice discovers a brass pocket watch capable of rewinding a single memory—only to learn each turn alters someone else’s tomorrow.',
    genres: ['Fantasy', 'Drama', 'Romance'],
    language: 'English',
    runtime: 134,
    rating: 8.7,
    ageRating: 'PG',
    releaseDate: '2026-11-28',
    status: 'NOW_SHOWING',
    cast: ['Saoirse Finch', 'Dev Patel', 'Tilda Sterling'],
    director: 'Greta Almodovar',
    trailerUrl: 'https://www.youtube.com/watch?v=n9xhJrPXop4',
    accent: '#d4af37',
    accent2: '#141726',
    year: '2026',
  },
  {
    slug: 'monsoon-symphony',
    title: 'Monsoon Symphony',
    subtitle: 'A Song Across Generations',
    synopsis:
      'Two estranged classical prodigies reunite in Mumbai during the heaviest monsoon in a century to restore their late mentor’s lost raga before the historic concert hall is demolished.',
    genres: ['Drama', 'Music'],
    language: 'Hindi',
    runtime: 141,
    rating: 8.4,
    ageRating: 'PG',
    releaseDate: '2026-12-06',
    status: 'NOW_SHOWING',
    cast: ['Aarav Kapoor', 'Meera Nair', 'Vikram Sethi'],
    director: 'Zoya Menon',
    trailerUrl: 'https://www.youtube.com/watch?v=uYPbbksJxIg',
    accent: '#f59e0b',
    accent2: '#0f1c24',
    year: '2026',
  },
  {
    slug: 'cyber-requiem',
    title: 'Cyber Requiem 2099',
    subtitle: 'Upload Your Soul',
    synopsis:
      'A forensic memory diver uncovers an encrypted consciousness hidden inside New Seoul’s municipal grid, igniting a city-wide chase between rogue AI factions and corporate enforcers.',
    genres: ['Sci-Fi', 'Action', 'Mystery'],
    language: 'Korean',
    runtime: 138,
    rating: 8.8,
    ageRating: 'R',
    releaseDate: '2027-01-15',
    status: 'COMING_SOON',
    cast: ['Min-ho Park', 'Ji-yeon Kim', 'Bong Soo'],
    director: 'Chan-wook Lim',
    trailerUrl: 'https://www.youtube.com/watch?v=gCcx85zbxz4',
    accent: '#ec4899',
    accent2: '#170f29',
    year: '2027',
  },
  {
    slug: 'echoes-of-avalon',
    title: 'Echoes of Avalon',
    subtitle: 'Before The Crown Fell',
    synopsis:
      'Forged in myth and steel, a forgotten order of knights rides into the northern mist to seal an ancient rift threatening both crown and realm.',
    genres: ['Fantasy', 'Adventure', 'Action'],
    language: 'English',
    runtime: 155,
    rating: 8.1,
    ageRating: 'PG-13',
    releaseDate: '2027-02-05',
    status: 'COMING_SOON',
    cast: ['Henry Cavill-Vane', 'Freya Lind', 'Idris Okafor'],
    director: 'Ridley Vance',
    trailerUrl: 'https://www.youtube.com/watch?v=Way9Dexny3w',
    accent: '#eab308',
    accent2: '#131d19',
    year: '2027',
  },
  {
    slug: 'glass-ocean',
    title: 'Glass Ocean',
    subtitle: 'Beneath The Silence',
    synopsis:
      'A deep-sea cartographer aboard an autonomous research vessel discovers a bioluminescent trench pulsing with rhythmic signals that mirror human brainwaves.',
    genres: ['Thriller', 'Sci-Fi', 'Mystery'],
    language: 'French',
    runtime: 118,
    rating: 8.3,
    ageRating: 'PG-13',
    releaseDate: '2027-02-20',
    status: 'COMING_SOON',
    cast: ['Lea Moreau', 'Vincent Cassel-Roy', 'Omar Sylla'],
    director: 'Celine Sciamma-B',
    trailerUrl: 'https://www.youtube.com/watch?v=tFMo3UJ4B4g',
    accent: '#38bdf8',
    accent2: '#091826',
    year: '2027',
  },
];

async function main() {
  console.log('Seeding CineMax database...');
  fs.mkdirSync(SEED_ASSETS_DIR, { recursive: true });

  // Clean existing records in deterministic order for clean re-seeding
  await prisma.bookedSeat.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.showtime.deleteMany();
  await prisma.screen.deleteMany();
  await prisma.movie.deleteMany();
  await prisma.user.deleteMany();

  // Create Users
  const adminHash = await bcrypt.hash('Admin@123', 10);
  const userHash = await bcrypt.hash('User@123', 10);

  const [adminUser, alexUser, mayaUser, liamUser] = await Promise.all([
    prisma.user.create({
      data: {
        name: 'Elena Vance (Admin)',
        email: 'admin@cinemax.com',
        passwordHash: adminHash,
        role: 'ADMIN',
        isActive: true,
      },
    }),
    prisma.user.create({
      data: {
        name: 'Alex Rivera',
        email: 'alex@cinemax.com',
        passwordHash: userHash,
        role: 'USER',
        isActive: true,
      },
    }),
    prisma.user.create({
      data: {
        name: 'Maya Chen',
        email: 'maya@cinemax.com',
        passwordHash: userHash,
        role: 'USER',
        isActive: true,
      },
    }),
    prisma.user.create({
      data: {
        name: 'Liam O’Connor',
        email: 'liam@cinemax.com',
        passwordHash: userHash,
        role: 'USER',
        isActive: true,
      },
    }),
  ]);

  // Create Screens
  const [screenImax, screenStd, screenVip] = await Promise.all([
    prisma.screen.create({
      data: {
        name: 'Screen 1 IMAX',
        screenType: 'IMAX',
        rows: 10,
        cols: 12,
        vipRows: JSON.stringify(['H', 'I', 'J']),
        basePrice: 16.0,
        vipPrice: 24.0,
      },
    }),
    prisma.screen.create({
      data: {
        name: 'Screen 2 Standard',
        screenType: 'STANDARD',
        rows: 8,
        cols: 10,
        vipRows: JSON.stringify(['G', 'H']),
        basePrice: 12.0,
        vipPrice: 17.5,
      },
    }),
    prisma.screen.create({
      data: {
        name: 'Screen 3 VIP Recliner',
        screenType: 'VIP_RECLINER',
        rows: 6,
        cols: 8,
        vipRows: JSON.stringify(['A', 'B', 'C', 'D', 'E', 'F']),
        basePrice: 22.0,
        vipPrice: 28.0,
      },
    }),
  ]);

  // Generate Poster/Backdrop SVG assets and create Movies
  const createdMovies = [];
  for (const m of MOVIES_SEED) {
    const posterFile = `${m.slug}-poster.svg`;
    const backdropFile = `${m.slug}-backdrop.svg`;
    fs.writeFileSync(path.join(SEED_ASSETS_DIR, posterFile), createPosterSvg(m));
    fs.writeFileSync(path.join(SEED_ASSETS_DIR, backdropFile), createBackdropSvg(m));

    const movie = await prisma.movie.create({
      data: {
        title: m.title,
        synopsis: m.synopsis,
        genres: JSON.stringify(m.genres),
        language: m.language,
        runtime: m.runtime,
        rating: m.rating,
        ageRating: m.ageRating,
        releaseDate: new Date(m.releaseDate),
        status: m.status,
        cast: JSON.stringify(m.cast),
        director: m.director,
        posterUrl: `/uploads/seed/${posterFile}`,
        backdropUrl: `/uploads/seed/${backdropFile}`,
        trailerUrl: m.trailerUrl,
      },
    });
    createdMovies.push(movie);
  }

  const nowShowing = createdMovies.filter((m) => m.status === 'NOW_SHOWING');
  const screens = [screenImax, screenStd, screenVip];

  // Schedule non-overlapping showtimes across next 7 days
  const now = new Date();
  const baseDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const timeSlots = [
    { hour: 11, minute: 30 },
    { hour: 15, minute: 0 },
    { hour: 18, minute: 30 },
    { hour: 21, minute: 45 },
  ];

  const createdShowtimes = [];
  for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
    for (let sIdx = 0; sIdx < screens.length; sIdx++) {
      const screen = screens[sIdx];
      for (let tIdx = 0; tIdx < timeSlots.length; tIdx++) {
        const movie = nowShowing[(dayOffset + sIdx + tIdx) % nowShowing.length];
        const slot = timeSlots[tIdx];
        const startTime = new Date(
          baseDate.getFullYear(),
          baseDate.getMonth(),
          baseDate.getDate() + dayOffset,
          slot.hour,
          slot.minute,
          0,
          0
        );
        const endTime = new Date(startTime.getTime() + (movie.runtime + 15) * 60000);

        const st = await prisma.showtime.create({
          data: {
            movieId: movie.id,
            screenId: screen.id,
            startTime,
            endTime,
            basePrice: screen.basePrice,
            vipPrice: screen.vipPrice,
          },
          include: { screen: true, movie: true },
        });
        createdShowtimes.push(st);
      }
    }
  }

  // Create realistic sample bookings over the last 5 days + today so analytics & seat maps are populated
  const sampleBookingsData = [
    {
      user: alexUser,
      showtime: createdShowtimes.find((s) => s.startTime > now) || createdShowtimes[2],
      seats: ['H5', 'H6', 'H7'],
      daysAgo: 0,
      ref: 'CMX-20261215-AX91',
    },
    {
      user: mayaUser,
      showtime: createdShowtimes.find((s) => s.startTime > now) || createdShowtimes[3],
      seats: ['D4', 'D5'],
      daysAgo: 0,
      ref: 'CMX-20261215-MY42',
    },
    {
      user: liamUser,
      showtime: createdShowtimes[5] || createdShowtimes[0],
      seats: ['E6', 'E7', 'E8', 'E9'],
      daysAgo: 1,
      ref: 'CMX-20261214-LM08',
    },
    {
      user: alexUser,
      showtime: createdShowtimes[9] || createdShowtimes[1],
      seats: ['I3', 'I4'],
      daysAgo: 2,
      ref: 'CMX-20261213-AX33',
    },
    {
      user: mayaUser,
      showtime: createdShowtimes[14] || createdShowtimes[2],
      seats: ['C2', 'C3', 'C4'],
      daysAgo: 3,
      ref: 'CMX-20261212-MY77',
    },
    {
      user: liamUser,
      showtime: createdShowtimes[18] || createdShowtimes[3],
      seats: ['B5', 'B6'],
      daysAgo: 4,
      ref: 'CMX-20261211-LM19',
    },
  ];

  for (const item of sampleBookingsData) {
    if (!item.showtime) continue;
    const vipSet = new Set(JSON.parse(item.showtime.screen.vipRows));
    let subtotal = 0;
    const seatRows = item.seats.map((label) => {
      const isVip = vipSet.has(label[0]);
      const price = isVip ? item.showtime.vipPrice : item.showtime.basePrice;
      subtotal += price;
      return { seatLabel: label, isVip, price };
    });
    const serviceFee = Math.round(item.seats.length * 1.5 * 100) / 100;
    const totalAmount = Math.round((subtotal + serviceFee) * 100) / 100;
    const createdAt = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - item.daysAgo,
      10 + item.daysAgo,
      15
    );

    await prisma.booking.create({
      data: {
        bookingRef: item.ref,
        userId: item.user.id,
        showtimeId: item.showtime.id,
        seats: JSON.stringify(item.seats),
        ticketCount: item.seats.length,
        subtotal,
        serviceFee,
        totalAmount,
        status: 'CONFIRMED',
        paymentLast4: '4242',
        createdAt,
        bookedSeats: {
          create: seatRows.map((sr) => ({
            showtimeId: item.showtime.id,
            seatLabel: sr.seatLabel,
            isVip: sr.isVip,
            price: sr.price,
          })),
        },
      },
    });
  }

  console.log('Seed complete:');
  console.log(`  Admin: ${adminUser.email} / Admin@123`);
  console.log(`  User:  ${alexUser.email} / User@123`);
  console.log(`  Movies: ${createdMovies.length}, Screens: ${screens.length}, Showtimes: ${createdShowtimes.length}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

