/**
 * Catalog Resolver - Hero-Based Catalog
 *
 * This module loads the catalog from the hero section and Postgres.
 * Showcase items come from Admin → Hero section (managed via API).
 * All other items are loaded from Postgres via API routes.
 *
 * NO hardcoded items - everything is dynamic and admin-managed.
 */

import { MediaItem } from '@/types/media';

/**
 * Fetch hero item IDs from the hero API
 */
async function fetchHeroItemIds(): Promise<string[]> {
  try {
    const response = await fetch('/api/admin/hero');
    if (response.ok) {
      const data = await response.json();
      return data.heroItems || [];
    }
    return [];
  } catch (error) {
    console.error('[CatalogResolver] Error fetching hero items:', error);
    return [];
  }
}

/**
 * Fetch all items from Postgres via API
 */
async function fetchAllItems(): Promise<MediaItem[]> {
  try {
    const response = await fetch('/api/admin/list-items');
    if (response.ok) {
      const data = await response.json();
      return data.items || [];
    }
    return [];
  } catch (error) {
    console.error('[CatalogResolver] Error fetching all items:', error);
    return [];
  }
}

/**
 * Resolve the full catalog
 * Returns hero items first (showcase), then all other items
 */
export async function resolveCatalog(): Promise<MediaItem[]> {
  const heroItemIds = await fetchHeroItemIds();
  const allItems = await fetchAllItems();

  // Separate hero items and other items
  const heroItems = allItems.filter(item => heroItemIds.includes(item.id));
  const otherItems = allItems.filter(item => !heroItemIds.includes(item.id));

  // Return hero items first, then other items
  return [...heroItems, ...otherItems];
}

/**
 * Get an item by ID from the catalog
 */
export async function getItemById(id: string): Promise<MediaItem | undefined> {
  const allItems = await fetchAllItems();
  return allItems.find(item => item.id === id);
}

/**
 * Check if an item is a hero item
 */
export function isHeroItem(id: string): boolean {
  // This is a static check - for dynamic, you'd need to fetch hero items
  // For now, this is a placeholder
  return false;
}

/**
 * Get hero item IDs
 */
export async function getHeroItemIds(): Promise<string[]> {
  return await fetchHeroItemIds();
}

/**
 * Get static catalog (deprecated - kept for compatibility)
 */
export function getStaticCatalog(): MediaItem[] {
  return [];
}

/**
 * Get a specific static item by ID (deprecated - kept for compatibility)
 */
export function getStaticItemById(id: string): MediaItem | undefined {
  return undefined;
}

/**
 * Check if an item is in the static catalog (deprecated - kept for compatibility)
 */
export function isStaticItem(id: string): boolean {
  return false;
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
