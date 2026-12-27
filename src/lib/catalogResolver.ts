/**
 * Catalog Resolver - Single Source of Truth for Media Items
 *
 * This module implements the three-layer persistence model using Vercel Blob:
 * 1. Static Catalog (read-only baseline)
 * 2. Persistent Overrides (admin changes to static items)
 * 3. Admin-Created Items (full admin control)
 *
 * Resolution: Static + Overrides + Admin-Created - Deleted
 *
 * Fallback: If Vercel Blob is not configured, uses localStorage for persistence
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

// localStorage fallback keys
const LOCALSTORAGE_OVERRIDES_KEY = 'catalog_overrides';
const LOCALSTORAGE_DELETIONS_KEY = 'catalog_deletions';
const LOCALSTORAGE_ADMIN_ITEMS_KEY = 'catalog_admin_items';

// localStorage helper functions
function saveToLocalStorage(key: string, data: any): void {
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.warn(`[CatalogResolver] Failed to save to localStorage (${key}):`, error);
    }
  }
}

function loadFromLocalStorage<T>(key: string): T | null {
  if (typeof window !== 'undefined') {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.warn(`[CatalogResolver] Failed to load from localStorage (${key}):`, error);
      return null;
    }
  }
  return null;
}

function removeFromLocalStorage(key: string): void {
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.warn(`[CatalogResolver] Failed to remove from localStorage (${key}):`, error);
    }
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
  if (blobIsConfigured()) {
    try {
      const items = await listBlobItems();
      // Filter out items that exist in static catalog
      const staticIds = new Set(staticCatalogItems.map(item => item.id));
      return items.filter(item => !staticIds.has(item.id));
    } catch (error) {
      console.warn('[CatalogResolver] Failed to load admin items from blob:', error);
    }
  }

  // Fallback to localStorage
  const localAdminItems = loadFromLocalStorage<MediaItem[]>(LOCALSTORAGE_ADMIN_ITEMS_KEY);
  return localAdminItems || [];
}

/**
 * Load override records from Vercel Blob
 * These are modifications to static catalog items
 */
async function loadOverrides(): Promise<MediaItemOverride[]> {
  console.log('[CatalogResolver] Loading overrides, blob configured:', blobIsConfigured());
  
  if (blobIsConfigured()) {
    try {
      const overrides = await listBlobOverrides();
      console.log('[CatalogResolver] Loaded overrides from blob:', overrides.length);
      return overrides.map((item: BlobOverride) => ({
        id: item.id,
        overrides: item.overrides,
        updatedAt: new Date(item.updatedAt),
      }));
    } catch (error) {
      console.warn('[CatalogResolver] Failed to load overrides from blob:', error);
    }
  }

  console.log('[CatalogResolver] Falling back to localStorage for overrides');
  // Fallback to localStorage
  const localOverrides = loadFromLocalStorage<BlobOverride[]>(LOCALSTORAGE_OVERRIDES_KEY);
  if (!localOverrides) {
    console.log('[CatalogResolver] No local overrides found');
    return [];
  }

  console.log('[CatalogResolver] Loaded overrides from localStorage:', localOverrides.length);
  return localOverrides.map((item: BlobOverride) => ({
    id: item.id,
    overrides: item.overrides,
    updatedAt: new Date(item.updatedAt),
  }));
}

/**
 * Load deleted items from Vercel Blob
 * These are items that have been soft-deleted
 */
async function loadDeletedItems(): Promise<DeletedItem[]> {
  if (blobIsConfigured()) {
    try {
      const deletions = await listBlobDeletions();
      return deletions.map((item: BlobDeletion) => ({
        id: item.id,
        deletedAt: new Date(item.deletedAt),
        deletedBy: item.deletedBy,
      }));
    } catch (error) {
      console.warn('[CatalogResolver] Failed to load deletions from blob:', error);
    }
  }

  // Fallback to localStorage
  const localDeletions = loadFromLocalStorage<BlobDeletion[]>(LOCALSTORAGE_DELETIONS_KEY);
  if (!localDeletions) return [];

  return localDeletions.map((item: BlobDeletion) => ({
    id: item.id,
    deletedAt: new Date(item.deletedAt),
    deletedBy: item.deletedBy,
  }));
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
  console.log('[CatalogResolver] Saving override for item:', id, 'blob configured:', blobIsConfigured());
  
  if (blobIsConfigured()) {
    try {
      await storeBlobOverride(id, overrides);
      console.log('[CatalogResolver] Successfully saved override to blob');
      return;
    } catch (error) {
      console.warn('[CatalogResolver] Failed to save override to blob:', error);
      // Fall through to localStorage
    }
  }

  console.log('[CatalogResolver] Saving override to localStorage');
  // Fallback to localStorage
  const existingOverrides = loadFromLocalStorage<BlobOverride[]>(LOCALSTORAGE_OVERRIDES_KEY) || [];
  const updatedOverrides = existingOverrides.filter(o => o.id !== id);
  updatedOverrides.push({
    id,
    overrides,
    updatedAt: new Date().toISOString(),
  });
  saveToLocalStorage(LOCALSTORAGE_OVERRIDES_KEY, updatedOverrides);
  console.log('[CatalogResolver] Successfully saved override to localStorage');
}

/**
 * Soft delete an item
 */
export async function softDeleteItem(id: string, deletedBy?: string, reason?: string): Promise<void> {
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
      console.warn('[CatalogResolver] Failed to soft delete to blob:', error);
      // Fall through to localStorage
    }
  }

  // Fallback to localStorage
  const existingDeletions = loadFromLocalStorage<BlobDeletion[]>(LOCALSTORAGE_DELETIONS_KEY) || [];
  existingDeletions.push({
    id,
    deletedAt: new Date().toISOString(),
    deletedBy,
    reason,
  });
  saveToLocalStorage(LOCALSTORAGE_DELETIONS_KEY, existingDeletions);
}

/**
 * Restore a soft-deleted item
 */
export async function restoreItem(id: string): Promise<void> {
  if (blobIsConfigured()) {
    try {
      await restoreBlobItem(id);
      return;
    } catch (error) {
      console.warn('[CatalogResolver] Failed to restore from blob:', error);
      // Fall through to localStorage
    }
  }

  // Fallback to localStorage
  const existingDeletions = loadFromLocalStorage<BlobDeletion[]>(LOCALSTORAGE_DELETIONS_KEY) || [];
  const updatedDeletions = existingDeletions.filter(d => d.id !== id);
  saveToLocalStorage(LOCALSTORAGE_DELETIONS_KEY, updatedDeletions);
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
