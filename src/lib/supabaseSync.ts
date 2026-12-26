import { MediaItem, Collection } from '@/types/media';
import { 
  storeItem, 
  getItem, 
  listItems, 
  deleteItem as deleteBlobItem,
  storeCollection, 
  getCollection, 
  listCollections, 
  deleteCollection as deleteBlobCollection 
} from '@/lib/blobStorage';

// This file provides backward compatibility for the legacy mediaStore
// It now uses Vercel Blob instead of Supabase

// Load media items from Vercel Blob
export async function loadMediaItems(): Promise<MediaItem[]> {
  console.log('[SupabaseSync] Loading items from Vercel Blob');
  return await listItems();
}

// Load collections from Vercel Blob
export async function loadCollections(): Promise<Collection[]> {
  console.log('[SupabaseSync] Loading collections from Vercel Blob');
  return await listCollections();
}

// Sync media items to Vercel Blob
export async function syncMediaItems(items: MediaItem[]): Promise<void> {
  console.log('[SupabaseSync] Syncing items to Vercel Blob');
  for (const item of items) {
    try {
      await storeItem(item.id, item);
    } catch (error) {
      console.error('[SupabaseSync] Error syncing item:', item.id, error);
    }
  }
}

// Delete media item from Vercel Blob
export async function deleteMediaItem(id: string): Promise<void> {
  console.log('[SupabaseSync] Deleting item from Vercel Blob');
  await deleteBlobItem(id);
}

// Sync collections to Vercel Blob
export async function syncCollections(collections: Collection[]): Promise<void> {
  console.log('[SupabaseSync] Syncing collections to Vercel Blob');
  for (const collection of collections) {
    try {
      await storeCollection(collection.id, collection);
    } catch (error) {
      console.error('[SupabaseSync] Error syncing collection:', collection.id, error);
    }
  }
}

// Legacy function names for compatibility
export async function loadMediaItemsFromSupabase(): Promise<MediaItem[]> {
  return loadMediaItems();
}

export async function loadCollectionsFromSupabase(): Promise<Collection[]> {
  return loadCollections();
}
