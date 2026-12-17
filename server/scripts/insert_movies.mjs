import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const BATCHES = {
  1: [
    {
      title: 'Dune: Part Three',
      synopsis:
        'Twelve years after ascending the Golden Lion Throne, Paul Atreides faces a growing conspiracy among the Bene Gesserit, Spacing Guild, and Tleilaxu as the ecological transformation of Arrakis reshapes the universe.',
      genres: ['Sci-Fi', 'Adventure', 'Drama'],
      language: 'English',
      runtime: 162,
      rating: 8.7,
      ageRating: 'PG-13',
      releaseDate: new Date('2026-12-16'),
      status: 'NOW_SHOWING',
      cast: ['Timothée Chalamet', 'Zendaya', 'Florence Pugh', 'Rebecca Ferguson'],
      director: 'Denis Villeneuve',
      posterUrl: '/uploads/seed/solar-eclipse-poster.svg',
      backdropUrl: '/uploads/seed/solar-eclipse-backdrop.svg',
      trailerUrl: 'https://www.youtube.com/watch?v=Way9Dexny3w',
    },
    {
      title: 'I Play Rocky',
      synopsis:
        'The true story of how a struggling, unknown Sylvester Stallone fought against Hollywood studio resistance to star in his own screenplay and bring Rocky Balboa to the big screen.',
      genres: ['Biography', 'Drama', 'Sport'],
      language: 'English',
      runtime: 124,
      rating: 8.1,
      ageRating: 'PG-13',
      releaseDate: new Date('2026-11-06'),
      status: 'NOW_SHOWING',
      cast: ['Anthony Ippolito', 'Stephan James', 'AnnaSophia Robb'],
      director: 'Peter Farrelly',
      posterUrl: '/uploads/seed/velvet-noir-poster.svg',
      backdropUrl: '/uploads/seed/velvet-noir-backdrop.svg',
      trailerUrl: 'https://www.youtube.com/watch?v=uYPbbksJxIg',
    },
    {
      title: 'Peddi',
      synopsis:
        'Set in the rugged coastal belt of Andhra Pradesh, a fierce and determined young man rises against entrenched local syndicates to protect his community and honor.',
      genres: ['Action', 'Drama'],
      language: 'Telugu',
      runtime: 156,
      rating: 8.4,
      ageRating: 'UA',
      releaseDate: new Date('2026-03-27'),
      status: 'NOW_SHOWING',
      cast: ['Ram Charan', 'Janhvi Kapoor', 'Shiva Rajkumar'],
      director: 'Buchi Babu Sana',
      posterUrl: '/uploads/seed/crimson-drift-poster.svg',
      backdropUrl: '/uploads/seed/crimson-drift-backdrop.svg',
      trailerUrl: 'https://www.youtube.com/watch?v=YoHD9XEInc0',
    },
    {
      title: 'The RajaSaab',
      synopsis:
        'A carefree heir returns to his ancestral palace only to uncover a centuries-old supernatural curse, blending high-stakes comedy, romance, and eerie horror.',
      genres: ['Horror', 'Comedy', 'Fantasy'],
      language: 'Telugu',
      runtime: 149,
      rating: 8.0,
      ageRating: 'UA',
      releaseDate: new Date('2026-01-09'),
      status: 'NOW_SHOWING',
      cast: ['Prabhas', 'Nidhhi Agerwal', 'Malavika Mohanan', 'Sanjay Dutt'],
      director: 'Maruthi',
      posterUrl: '/uploads/seed/the-clockmakers-atlas-poster.svg',
      backdropUrl: '/uploads/seed/the-clockmakers-atlas-backdrop.svg',
      trailerUrl: 'https://www.youtube.com/watch?v=mqqft2x_Aa4',
    },
    {
      title: 'The Hunger Games: Sunrise on the Reaping',
      synopsis:
        'Twenty-four years before Katniss Everdeen, young Haymitch Abernathy is reaped for the 50th Hunger Games—the Second Quarter Quell—where twice as many tributes enter the arena.',
      genres: ['Action', 'Adventure', 'Sci-Fi'],
      language: 'English',
      runtime: 145,
      rating: 8.3,
      ageRating: 'PG-13',
      releaseDate: new Date('2026-11-20'),
      status: 'NOW_SHOWING',
      cast: ['Joseph Zada', 'Whitney Peak', 'Mckenna Grace'],
      director: 'Francis Lawrence',
      posterUrl: '/uploads/seed/echoes-of-avalon-poster.svg',
      backdropUrl: '/uploads/seed/echoes-of-avalon-backdrop.svg',
      trailerUrl: 'https://www.youtube.com/watch?v=n9xhJrPXop4',
    },
  ],
};

const batchNum = Number(process.argv[2] || 1);
const records = BATCHES[batchNum];
if (!records) {
  console.error(`Batch ${batchNum} not found`);
  process.exit(1);
}

let inserted = 0;
let skipped = 0;

await prisma.$transaction(async (tx) => {
  for (const m of records) {
    const existing = await tx.movie.findFirst({ where: { title: m.title } });
    if (existing) {
      skipped++;
      continue;
    }
    await tx.movie.create({
      data: {
        ...m,
        genres: JSON.stringify(m.genres),
        cast: JSON.stringify(m.cast),
      },
    });
    inserted++;
  }
});

console.log(`Batch ${batchNum} complete:`, { inserted, skipped });
await prisma.$disconnect();

