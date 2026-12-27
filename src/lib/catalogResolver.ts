/**
 * Catalog Resolver - Single Source of Truth for Media Items
 *
 * This module implements the three-layer persistence model using Vercel Blob:
 * 1. Static Catalog (read-only baseline)
 * 2. Persistent Overrides (admin changes to static items)
 * 3. Admin-Created Items (full admin control)
 *
 * Resolution: Static + Overrides + Admin-Created - Deleted
 */

import { MediaItem } from '@/types/media';

interface BlobOverride {
  id: string;
  overrides: Partial<MediaItem>;
  updatedAt: string;
}

interface BlobDeletion {
  id: string;
  deletedAt: string;
  deletedBy?: string;
  reason?: string;
}
import {
  listItems as listBlobItems,
  listOverrides as listBlobOverrides,
  listDeletions as listBlobDeletions,
  getItem as getBlobItem,
  storeOverride as storeBlobOverride,
  storeDeletion as storeBlobDeletion,
  restoreItem as restoreBlobItem,
  deleteItem as deleteBlobItem,
  isConfigured as blobIsConfigured
} from '@/lib/blobStorage';

// LocalStorage fallback for overrides when blob storage is not configured
const LOCALSTORAGE_OVERRIDES_KEY = 'catalog_overrides';
const LOCALSTORAGE_DELETIONS_KEY = 'catalog_deletions';

function getLocalStorageOverrides(): BlobOverride[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(LOCALSTORAGE_OVERRIDES_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function setLocalStorageOverride(override: BlobOverride): void {
  if (typeof window === 'undefined') return;
  try {
    const overrides = getLocalStorageOverrides();
    const index = overrides.findIndex(o => o.id === override.id);
    if (index >= 0) {
      overrides[index] = override;
    } else {
      overrides.push(override);
    }
    localStorage.setItem(LOCALSTORAGE_OVERRIDES_KEY, JSON.stringify(overrides));
  } catch (error) {
    console.error('[catalogResolver] Failed to save override to localStorage:', error);
  }
}

function deleteLocalStorageOverride(id: string): void {
  if (typeof window === 'undefined') return;
  try {
    const overrides = getLocalStorageOverrides().filter(o => o.id !== id);
    localStorage.setItem(LOCALSTORAGE_OVERRIDES_KEY, JSON.stringify(overrides));
  } catch (error) {
    console.error('[catalogResolver] Failed to delete override from localStorage:', error);
  }
}

function getLocalStorageDeletions(): BlobDeletion[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(LOCALSTORAGE_DELETIONS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function setLocalStorageDeletion(deletion: BlobDeletion): void {
  if (typeof window === 'undefined') return;
  try {
    const deletions = getLocalStorageDeletions();
    const index = deletions.findIndex(d => d.id === deletion.id);
    if (index >= 0) {
      deletions[index] = deletion;
    } else {
      deletions.push(deletion);
    }
    localStorage.setItem(LOCALSTORAGE_DELETIONS_KEY, JSON.stringify(deletions));
  } catch (error) {
    console.error('[catalogResolver] Failed to save deletion to localStorage:', error);
  }
}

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
 * Interface for override records
 * Stores only the fields that have been modified from static items
 */
interface MediaItemOverride {
  id: string; // Matches the static item ID
  overrides: Partial<MediaItem>;
  updatedAt: Date;
}

/**
 * Interface for deleted items (soft delete)
 */
interface DeletedItem {
  id: string;
  deletedAt: Date;
  deletedBy?: string; // Admin email if tracking
}

/**
 * Load all admin-created items from Vercel Blob
 * These are items that don't exist in the static catalog
 */
async function loadAdminCreatedItems(): Promise<MediaItem[]> {
  if (!blobIsConfigured()) {
    return [];
  }

  try {
    const items = await listBlobItems();
    // Filter out items that exist in static catalog
    const staticIds = new Set(staticCatalogItems.map(item => item.id));
    return items.filter(item => !staticIds.has(item.id));
  } catch (error) {
    return [];
  }
}

/**
 * Load override records from Vercel Blob
 * These are modifications to static catalog items
 */
async function loadOverrides(): Promise<MediaItemOverride[]> {
  // Try to load from blob storage first
  if (blobIsConfigured()) {
    try {
      const overrides = await listBlobOverrides();
      return overrides.map((item: BlobOverride) => ({
        id: item.id,
        overrides: item.overrides,
        updatedAt: new Date(item.updatedAt),
      }));
    } catch (error) {
      console.error('[catalogResolver] Error loading overrides from blob:', error);
    }
  }

  // Fallback to localStorage
  try {
    const localStorageOverrides = getLocalStorageOverrides();
    return localStorageOverrides.map((item: BlobOverride) => ({
      id: item.id,
      overrides: item.overrides,
      updatedAt: new Date(item.updatedAt),
    }));
  } catch (error) {
    console.error('[catalogResolver] Error loading overrides from localStorage:', error);
    return [];
  }
}

/**
 * Load deleted items from Vercel Blob
 * These are items that have been soft-deleted
 */
async function loadDeletedItems(): Promise<DeletedItem[]> {
  // Try to load from blob storage first
  if (blobIsConfigured()) {
    try {
      const deletions = await listBlobDeletions();
      return deletions.map((item: BlobDeletion) => ({
        id: item.id,
        deletedAt: new Date(item.deletedAt),
        deletedBy: item.deletedBy,
      }));
    } catch (error) {
      console.error('[catalogResolver] Error loading deletions from blob:', error);
    }
  }

  // Fallback to localStorage
  try {
    const localStorageDeletions = getLocalStorageDeletions();
    return localStorageDeletions.map((item: BlobDeletion) => ({
      id: item.id,
      deletedAt: new Date(item.deletedAt),
      deletedBy: item.deletedBy,
    }));
  } catch (error) {
    console.error('[catalogResolver] Error loading deletions from localStorage:', error);
    return [];
  }
}

/**
 * Apply overrides to a static item
 * Returns a new MediaItem with overrides applied
 */
function applyOverrides(item: MediaItem, overrides: Partial<MediaItem>): MediaItem {
  return {
    ...item,
    ...overrides,
    updatedAt: overrides.updatedAt || new Date(),
  };
}

/**
 * Resolve the complete catalog
 * 
 * Algorithm:
 * 1. Start with static catalog items
 * 2. Apply overrides to static items
 * 3. Add admin-created items
 * 4. Remove deleted items
 * 
 * @returns Unified catalog with all items
 */
export async function resolveCatalog(): Promise<MediaItem[]> {

  // Load all data sources
  const [adminCreatedItems, overrides, deletedItems] = await Promise.all([
    loadAdminCreatedItems(),
    loadOverrides(),
    loadDeletedItems(),
  ]);

  // Create override lookup map
  const overrideMap = new Map<string, Partial<MediaItem>>();
  overrides.forEach(override => {
    overrideMap.set(override.id, override.overrides);
  });

  // Create deleted items lookup set
  const deletedIds = new Set<string>(deletedItems.map(item => item.id));

  // Resolve static catalog with overrides
  const resolvedStaticItems = staticCatalogItems
    .map(item => {
      const itemOverrides = overrideMap.get(item.id);
      if (itemOverrides) {
        return applyOverrides(item, itemOverrides);
      }
      return item;
    })
    .filter(item => !deletedIds.has(item.id));

  // Combine all items
  const completeCatalog = [
    ...resolvedStaticItems,
    ...adminCreatedItems.filter(item => !deletedIds.has(item.id)),
  ];

  return completeCatalog;
}

/**
 * Get a single item by ID from the resolved catalog
 */
export async function getItemById(id: string): Promise<MediaItem | undefined> {
  const catalog = await resolveCatalog();
  return catalog.find(item => item.id === id);
}

/**
 * Check if an item exists in the static catalog
 */
export function isStaticItem(id: string): boolean {
  return staticCatalogItems.some(item => item.id === id);
}

/**
 * Get all static catalog item IDs
 */
export function getStaticItemIds(): string[] {
  return staticCatalogItems.map(item => item.id);
}

/**
 * Save an override for a static item
 * This creates or updates an override record
 */
export async function saveOverride(
  id: string,
  overrides: Partial<MediaItem>
): Promise<void> {
  // Try to save to blob storage first
  if (blobIsConfigured()) {
    try {
      await storeBlobOverride(id, overrides);
      return;
    } catch (error) {
      console.error('[catalogResolver] Failed to save override to blob, falling back to localStorage:', error);
    }
  }

  // Fallback to localStorage
  try {
    setLocalStorageOverride({
      id,
      overrides,
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('[catalogResolver] Failed to save override to localStorage:', error);
    throw new Error('Failed to save override');
  }
}

/**
 * Soft delete an item
 */
export async function softDeleteItem(id: string, deletedBy?: string, reason?: string): Promise<void> {
  // Try to save to blob storage first
  if (blobIsConfigured()) {
    try {
      // First, get the item data to preserve it
      const item = await getItemById(id);
      if (!item) {
        throw new Error('Item not found');
      }

      await storeBlobDeletion(id, item, deletedBy, reason);
      return;
    } catch (error) {
      console.error('[catalogResolver] Failed to soft delete to blob, falling back to localStorage:', error);
    }
  }

  // Fallback to localStorage
  try {
    setLocalStorageDeletion({
      id,
      deletedAt: new Date().toISOString(),
      deletedBy,
      reason,
    });
  } catch (error) {
    console.error('[catalogResolver] Failed to soft delete to localStorage:', error);
    throw new Error('Failed to soft delete item');
  }
}

/**
 * Restore a soft-deleted item
 */
export async function restoreItem(id: string): Promise<void> {
  if (!blobIsConfigured()) {
    throw new Error('Vercel Blob not configured. Cannot restore items.');
  }

  try {
    await restoreBlobItem(id);
  } catch (error) {
    throw error;
  }
}

/**
 * Permanently delete an item (admin-created only)
 * Cannot permanently delete static items
 */
export async function permanentDeleteItem(id: string): Promise<void> {
  if (isStaticItem(id)) {
    throw new Error('Cannot permanently delete static catalog items. Use soft delete instead.');
  }
  
  if (!blobIsConfigured()) {
    throw new Error('Vercel Blob not configured. Cannot delete items.');
  }

  try {
    await deleteBlobItem(id);
  } catch (error) {
    throw error;
  }
}
