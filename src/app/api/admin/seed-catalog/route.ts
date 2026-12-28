import { NextRequest, NextResponse } from 'next/server';
import { put } from '@vercel/blob';

export const dynamic = 'force-dynamic';

// Hardcoded catalog items from catalogResolver.ts
const staticCatalogItems = [
  {
    id: 'showcase-1',
    title: 'Fight Club',
    description: 'An insomniac office worker and a devil-may-care soap maker form an underground fight club that evolves into much more.',
    type: 'movie',
    category: 'Psychological Thriller',
    genres: ['Drama', 'Thriller'],
    poster: 'https://image.tmdb.org/t/p/w500/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg',
    banner: 'https://image.tmdb.org/t/p/original/hZkgoQYus5vegHoetLkCJzb17zJ.jpg',
    releaseYear: 1999,
    status: 'completed',
    personalRating: 9.4,
    personalReview: 'A masterpiece of psychological storytelling that challenges everything you think you know.',
    whyItMattered: 'A story that completely changed how I saw identity and modern life.',
    isFavorite: true,
    language: 'English',
    runtime: 139,
    tags: ['Psychological', 'Cult Classic', 'Plot Twist', 'Dark', 'Masterpiece'],
    collections: ['Masterpieces', 'Mind-Blowing Stories', 'Movies That Changed My Life'],
    watchHistory: [],
    createdAt: new Date('2020-01-01').toISOString(),
    updatedAt: new Date('2020-01-01').toISOString(),
  },
  {
    id: 'showcase-2',
    title: 'Attack on Titan',
    description: 'After his hometown is destroyed and his mother is killed, young Eren Jaeger vows to cleanse the earth of the giant humanoid Titans that have brought humanity to the brink of extinction.',
    type: 'anime',
    category: 'Dark Fantasy',
    genres: ['Action', 'Drama', 'Fantasy'],
    poster: 'https://image.tmdb.org/t/p/w500/hTP1DtLGFamjfu8WqjnuQdP1n4i.jpg',
    banner: 'https://image.tmdb.org/t/p/original/rqbCbjB19amtOtFQbb3K2lgm2zv.jpg',
    releaseYear: 2013,
    status: 'completed',
    personalRating: 9.8,
    personalReview: 'The greatest anime ever made. A story of freedom, sacrifice, and the human spirit.',
    whyItMattered: 'One of the most ambitious stories I have ever experienced.',
    isFavorite: true,
    tags: ['War', 'Dark Fantasy', 'Mystery', 'Shonen', 'Masterpiece'],
    collections: ['Masterpieces', 'Peak Fiction', 'Anime I Recommend To Everyone'],
    watchHistory: [],
    createdAt: new Date('2019-06-01').toISOString(),
    updatedAt: new Date('2019-06-01').toISOString(),
    language: 'Japanese',
    studioImage: 'https://image.tmdb.org/t/p/original/wTPPnz05ZCQgEQVeSOxTkUCyhr5.png',
    providerMetadata: { episodes: 87, seasons: 4 },
  },
];

export async function POST(request: NextRequest) {
  try {
    const token = process.env.NEXT_PUBLIC_BLOB_READ_WRITE_TOKEN || process.env.BLOB_READ_WRITE_TOKEN || '';
    if (!token) {
      return NextResponse.json({ error: 'Blob storage not configured' }, { status: 500 });
    }

    let seededCount = 0;
    const seededItems: string[] = [];

    for (const item of staticCatalogItems) {
      try {
        const content = JSON.stringify(item, null, 2);
        const blob = new Blob([content], { type: 'application/json' });

        const key = `catalog/items/${item.id}.json`;
        await put(key, blob, {
          access: 'public',
          addRandomSuffix: false,
          allowOverwrite: true,
          token,
        });

        seededCount++;
        seededItems.push(item.title);
      } catch (error) {
        console.error(`Failed to seed item ${item.id}:`, error);
      }
    }

    return NextResponse.json({
      success: true,
      seededCount,
      seededItems,
      message: `Successfully seeded ${seededCount} items to blob storage.`,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to seed catalog' }, { status: 500 });
  }
}
