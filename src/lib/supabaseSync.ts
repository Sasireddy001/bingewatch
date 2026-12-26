import { MediaItem, Collection } from '@/types/media';

// This file is kept for backward compatibility
// Supabase has been replaced with Vercel Blob storage
// All functions now return empty arrays or are no-ops

// Load media items (no-op - returns empty array)
export async function loadMediaItems(): Promise<MediaItem[]> {
  console.log('[SupabaseSync] Supabase sync disabled - using Vercel Blob instead');
  return [];
}

// Load collections (no-op - returns empty array)
export async function loadCollections(): Promise<Collection[]> {
  console.log('[SupabaseSync] Supabase sync disabled - using Vercel Blob instead');
  return [];
}

// Sync media items (no-op)
export async function syncMediaItems(items: MediaItem[]): Promise<void> {
  console.log('[SupabaseSync] Supabase sync disabled - using Vercel Blob instead');
}

// Delete media item (no-op)
export async function deleteMediaItem(id: string): Promise<void> {
  console.log('[SupabaseSync] Supabase sync disabled - using Vercel Blob instead');
}

// Sync collections (no-op)
export async function syncCollections(collections: Collection[]): Promise<void> {
  console.log('[SupabaseSync] Supabase sync disabled - using Vercel Blob instead');
}

// Legacy function names for compatibility
export async function loadMediaItemsFromSupabase(): Promise<MediaItem[]> {
  return loadMediaItems();
}

export async function loadCollectionsFromSupabase(): Promise<Collection[]> {
  return loadCollections();
}
