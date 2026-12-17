import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SEED_DIR = path.resolve(__dirname, '../uploads/seed');

function makePoster({ slug, title, subtitle, genres, accent, accent2, rating, year }) {
  const safeTitle = title.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const words = safeTitle.split(' ');
  const mid = Math.ceil(words.length / 2);
  const line1 = words.slice(0, mid).join(' ');
  const line2 = words.slice(mid).join(' ');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 900" width="600" height="900">
  <defs>
    <linearGradient id="bg-${slug}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#07080d"/>
      <stop offset="50%" stop-color="${accent2}"/>
      <stop offset="100%" stop-color="#050508"/>
    </linearGradient>
    <radialGradient id="glow-${slug}" cx="50%" cy="38%" r="48%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.6"/>
      <stop offset="70%" stop-color="${accent}" stop-opacity="0.1"/>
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
  <circle cx="300" cy="330" r="76" fill="${accent}" fill-opacity="0.2"/>
  <path d="M120 620 L300 220 L480 620 Z" fill="${accent}" fill-opacity="0.08" stroke="${accent}" stroke-opacity="0.25" stroke-width="1.5"/>
  <rect width="600" height="900" fill="url(#fade-${slug})"/>
  <rect x="34" y="34" width="96" height="32" rx="16" fill="#000000" fill-opacity="0.65" stroke="${accent}" stroke-opacity="0.6"/>
  <text x="82" y="55" text-anchor="middle" fill="#f5c518" font-family="system-ui, sans-serif" font-size="14" font-weight="700">★ ${rating}</text>
  <text x="560" y="56" text-anchor="end" fill="#a1a1aa" font-family="system-ui, sans-serif" font-size="13" font-weight="600" letter-spacing="3">${year}</text>
  <text x="300" y="655" text-anchor="middle" fill="${accent}" font-family="system-ui, sans-serif" font-size="13" font-weight="700" letter-spacing="5">${subtitle.toUpperCase()}</text>
  <text x="300" y="720" text-anchor="middle" fill="#ffffff" font-family="system-ui, sans-serif" font-size="38" font-weight="800" letter-spacing="1">${line1.toUpperCase()}</text>
  ${line2 ? `<text x="300" y="768" text-anchor="middle" fill="#ffffff" font-family="system-ui, sans-serif" font-size="38" font-weight="800" letter-spacing="1">${line2.toUpperCase()}</text>` : ''}
  <text x="300" y="830" text-anchor="middle" fill="#a1a1aa" font-family="system-ui, sans-serif" font-size="14" font-weight="500" letter-spacing="2">${genres.join('  •  ').toUpperCase()}</text>
  <rect x="240" y="858" width="120" height="3" rx="1.5" fill="${accent}"/>
</svg>`;
}

function makeBackdrop({ slug, title, accent, accent2 }) {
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
  <rect width="1600" height="900" fill="url(#bleft-${slug})"/>
  <text x="1480" y="845" text-anchor="end" fill="#ffffff" fill-opacity="0.07" font-family="system-ui, sans-serif" font-size="84" font-weight="900" letter-spacing="6">${safeTitle.toUpperCase()}</text>
</svg>`;
}

const ITEMS = [
  {
    title: 'Dune: Part Three',
    slug: 'dune-part-three',
    subtitle: 'Long Live The Fighters',
    genres: ['Sci-Fi', 'Adventure', 'Drama'],
    accent: '#d97706',
    accent2: '#231709',
    rating: '8.7',
    year: '2026',
  },
  {
    title: 'I Play Rocky',
    slug: 'i-play-rocky',
    subtitle: 'Every Champion Starts Somewhere',
    genres: ['Biography', 'Drama', 'Sport'],
    accent: '#dc2626',
    accent2: '#1f0d0d',
    rating: '8.1',
    year: '2026',
  },
  {
    title: 'Peddi',
    slug: 'peddi',
    subtitle: 'A Coastal Legend Rises',
    genres: ['Action', 'Drama'],
    accent: '#ea580c',
    accent2: '#241208',
    rating: '8.4',
    year: '2026',
  },
  {
    title: 'The RajaSaab',
    slug: 'the-rajasaab',
    subtitle: 'Royal Horror Comedy',
    genres: ['Horror', 'Comedy', 'Fantasy'],
    accent: '#9333ea',
    accent2: '#190b28',
    rating: '8.0',
    year: '2026',
  },
  {
    title: 'The Hunger Games: Sunrise on the Reaping',
    slug: 'sunrise-on-the-reaping',
    subtitle: 'The 50th Hunger Games',
    genres: ['Action', 'Adventure', 'Sci-Fi'],
    accent: '#f59e0b',
    accent2: '#1f1606',
    rating: '8.3',
    year: '2026',
  },
];

fs.mkdirSync(SEED_DIR, { recursive: true });

for (const item of ITEMS) {
  const posterFile = `${item.slug}-poster.svg`;
  const backdropFile = `${item.slug}-backdrop.svg`;
  fs.writeFileSync(path.join(SEED_DIR, posterFile), makePoster(item));
  fs.writeFileSync(path.join(SEED_DIR, backdropFile), makeBackdrop(item));

  await prisma.movie.updateMany({
    where: { title: item.title },
    data: {
      posterUrl: `/uploads/seed/${posterFile}`,
      backdropUrl: `/uploads/seed/${backdropFile}`,
    },
  });
}

console.log('Generated and linked custom poster & backdrop images for 5 movies.');
await prisma.$disconnect();

