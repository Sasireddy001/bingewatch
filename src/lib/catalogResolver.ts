/**
 * Catalog Resolver - Single Source of Truth for Media Items
 * 
 * This module implements the three-layer persistence model:
 * 1. Static Catalog (read-only baseline)
 * 2. Persistent Overrides (admin changes to static items)
 * 3. Admin-Created Items (full admin control)
 * 
 * Resolution: Static + Overrides + Admin-Created - Deleted
 */

import { createClient } from '@supabase/supabase-js';
import { MediaItem } from '@/types/media';
import { loadMediaItems as loadMediaItemsFromSupabase } from '@/lib/supabaseSync';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Use service role key for admin operations (bypasses RLS)
// Fall back to anon key for local development
const supabase = supabaseServiceKey 
  ? createClient(supabaseUrl, supabaseServiceKey)
  : (supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null);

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
 * Load all admin-created items from Supabase
 * These are items that don't exist in the static catalog
 */
async function loadAdminCreatedItems(): Promise<MediaItem[]> {
  try {
    const items = await loadMediaItemsFromSupabase();
    // Filter out items that exist in static catalog
    const staticIds = new Set(staticCatalogItems.map(item => item.id));
    return items.filter(item => !staticIds.has(item.id));
  } catch (error) {
    console.error('[CatalogResolver] Error loading admin-created items:', error);
    return [];
  }
}

/**
 * Load override records from Supabase
 * These are modifications to static catalog items
 */
async function loadOverrides(): Promise<MediaItemOverride[]> {
  if (!supabase) {
    console.warn('[CatalogResolver] Supabase not configured, no overrides loaded');
    return [];
  }

  try {
    const { data, error } = await supabase
      .from('media_item_overrides')
      .select('*');

    if (error) {
      // Table might not exist yet, that's okay
      console.warn('[CatalogResolver] Overrides table may not exist yet:', error.message);
      return [];
    }

    return (data || []).map((item: any) => ({
      id: item.id,
      overrides: item.overrides,
      updatedAt: new Date(item.updated_at),
    }));
  } catch (error) {
    console.error('[CatalogResolver] Error loading overrides:', error);
    return [];
  }
}

/**
 * Load deleted items from Supabase
 * These are items that have been soft-deleted
 */
async function loadDeletedItems(): Promise<DeletedItem[]> {
  if (!supabase) {
    console.warn('[CatalogResolver] Supabase not configured, no deleted items loaded');
    return [];
  }

  try {
    const { data, error } = await supabase
      .from('deleted_items')
      .select('*');

    if (error) {
      // Table might not exist yet, that's okay
      console.warn('[CatalogResolver] Deleted items table may not exist yet:', error.message);
      return [];
    }

    return (data || []).map((item: any) => ({
      id: item.id,
      deletedAt: new Date(item.deleted_at),
      deletedBy: item.deleted_by,
    }));
  } catch (error) {
    console.error('[CatalogResolver] Error loading deleted items:', error);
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
  console.time('catalog-resolution');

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

  console.timeEnd('catalog-resolution');
  console.log(`[CatalogResolver] Resolved ${completeCatalog.length} items:`, {
    static: staticCatalogItems.length,
    overrides: overrides.length,
    adminCreated: adminCreatedItems.length,
    deleted: deletedItems.length,
  });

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
  if (!supabase) {
    throw new Error('Supabase not configured. Cannot save overrides.');
  }

  try {
    const { error } = await supabase
      .from('media_item_overrides')
      .upsert({
        id,
        overrides,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'id' });

    if (error) {
      console.error('[CatalogResolver] Error saving override:', error);
      throw new Error(`Failed to save override: ${error.message}`);
    }

    console.log('[CatalogResolver] Successfully saved override for item:', id);
  } catch (error) {
    console.error('[CatalogResolver] Exception saving override:', error);
    throw error;
  }
}

/**
 * Soft delete an item
 */
export async function softDeleteItem(id: string, deletedBy?: string, reason?: string): Promise<void> {
  if (!supabase) {
    throw new Error('Supabase not configured. Cannot soft delete items.');
  }

  try {
    // First, get the item data to preserve it
    const item = await getItemById(id);
    if (!item) {
      throw new Error('Item not found');
    }

    const { error } = await supabase
      .from('deleted_items')
      .insert({
        id,
        original_data: item,
        deleted_at: new Date().toISOString(),
        deleted_by: deletedBy,
        deletion_reason: reason,
      });

    if (error) {
      console.error('[CatalogResolver] Error soft deleting item:', error);
      throw new Error(`Failed to soft delete: ${error.message}`);
    }

    console.log('[CatalogResolver] Successfully soft deleted item:', id);
  } catch (error) {
    console.error('[CatalogResolver] Exception soft deleting item:', error);
    throw error;
  }
}

/**
 * Restore a soft-deleted item
 */
export async function restoreItem(id: string): Promise<void> {
  if (!supabase) {
    throw new Error('Supabase not configured. Cannot restore items.');
  }

  try {
    const { error } = await supabase
      .from('deleted_items')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('[CatalogResolver] Error restoring item:', error);
      throw new Error(`Failed to restore: ${error.message}`);
    }

    console.log('[CatalogResolver] Successfully restored item:', id);
  } catch (error) {
    console.error('[CatalogResolver] Exception restoring item:', error);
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
  
  if (!supabase) {
    throw new Error('Supabase not configured. Cannot delete items.');
  }

  try {
    const { error } = await supabase
      .from('media_items')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('[CatalogResolver] Error permanently deleting item:', error);
      throw new Error(`Failed to delete: ${error.message}`);
    }

    console.log('[CatalogResolver] Successfully permanently deleted item:', id);
  } catch (error) {
    console.error('[CatalogResolver] Exception permanently deleting item:', error);
    throw error;
  }
}
