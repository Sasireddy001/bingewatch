/**
 * Catalog Resolver - Static Catalog Only
 *
 * This module now only provides the static catalog.
 * All CRUD operations go through API routes which use Vercel Postgres.
 *
 * This simplifies client-side code by avoiding direct storage access.
 */

import { MediaItem } from '@/types/media';

// Static catalog items (baseline, read-only)
// These are the curated items that should always exist
const staticCatalogItems: MediaItem[] = [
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
    createdAt: new Date('2020-01-01'),
    updatedAt: new Date('2020-01-01'),
  },
  {
    id: 'showcase-2',
    title: 'Attack on Titan',
    description: 'After his hometown is destroyed and his mother is killed, young Eren Jaeger vows to cleanse the earth of the giant humanoid Titans that have brought humanity to the brink of extinction.',
    type: 'anime',
    category: 'Dark Fantasy',
    genres: ['Action', 'Drama', 'Fantasy'],
    poster: 'https://image.tmdb.org/t/p/w500/hTP1DtLGFamjfu8WqjnuQD1n4i.jpg',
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
    createdAt: new Date('2019-06-01'),
    updatedAt: new Date('2019-06-01'),
    language: 'Japanese',
    studioImage: 'https://image.tmdb.org/t/p/original/wTPPnz05ZCQgEQVeSOxTkUCyhr5.png',
    providerMetadata: { episodes: 87, seasons: 4 },
  },
  // Additional static items would be here...
];

/**
 * Check if an item is in the static catalog
 */
export function isStaticItem(id: string): boolean {
  return staticCatalogItems.some(item => item.id === id);
}

/**
 * Get static catalog items
 */
export function getStaticCatalog(): MediaItem[] {
  return staticCatalogItems;
}

/**
 * Get a specific static item by ID
 */
export function getStaticItemById(id: string): MediaItem | undefined {
  return staticCatalogItems.find(item => item.id === id);
}

/**
 * Resolve the full catalog
 * NOTE: This now only returns static items.
 * Dynamic items (admin-created) should be loaded via API routes.
 */
export async function resolveCatalog(): Promise<MediaItem[]> {
  // For now, just return static items
  // In the future, this could call an API route to get the full catalog
  return staticCatalogItems;
}

/**
 * Get an item by ID from the catalog
 */
export async function getItemById(id: string): Promise<MediaItem | undefined> {
  const staticItem = staticCatalogItems.find(item => item.id === id);
  if (staticItem) {
    return staticItem;
  }

  // In the future, this could call an API route to get dynamic items
  return undefined;
}

/**
 * The following functions are kept for backward compatibility
 * but they no longer do anything - all operations go through API routes
 */

export async function saveOverride(): Promise<void> {
  // No-op - operations now go through API routes
}

export async function softDeleteItem(): Promise<void> {
  // No-op - operations now go through API routes
}

export async function restoreItem(): Promise<void> {
  // No-op - operations now go through API routes
}

export async function permanentDeleteItem(): Promise<void> {
  // No-op - operations now go through API routes
}
