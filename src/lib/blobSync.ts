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
// It uses Vercel Blob for all persistence operations

// Load media items from Vercel Blob
export async function loadMediaItems(): Promise<MediaItem[]> {
  return await listItems();
}

// Load collections from Vercel Blob
export async function loadCollections(): Promise<Collection[]> {
  return await listCollections();
}

// Sync media items to Vercel Blob
export async function syncMediaItems(items: MediaItem[]): Promise<void> {
  for (const item of items) {
    try {
      await storeItem(item.id, item);
    } catch (error) {
      // Silent failure - item will not be synced
    }
  }
}

// Delete media item from Vercel Blob
export async function deleteMediaItem(id: string): Promise<void> {
  await deleteBlobItem(id);
}

// Sync collections to Vercel Blob
export async function syncCollections(collections: Collection[]): Promise<void> {
  for (const collection of collections) {
    try {
      await storeCollection(collection.id, collection);
    } catch (error) {
      // Silent failure - collection will not be synced
    }
  }
}

// Legacy function names for compatibility
export async function loadMediaItemsFromBlob(): Promise<MediaItem[]> {
  return loadMediaItems();
}

export async function loadCollectionsFromBlob(): Promise<Collection[]> {
  return loadCollections();
}
