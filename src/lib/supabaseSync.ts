import { createClient } from '@supabase/supabase-js';
import { MediaItem, Collection } from '@/types/media';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

let supabase: any = null;

if (supabaseUrl && supabaseAnonKey) {
  supabase = createClient(supabaseUrl, supabaseAnonKey);
}

// Load media items from Supabase (read-only)
export async function loadMediaItems(): Promise<MediaItem[]> {
  console.time('supabase-fetch-items');
  
  if (!supabase) {
    console.timeEnd('supabase-fetch-items');
    // Silent fallback - Supabase not configured
    return [];
  }

  try {
    const { data, error } = await supabase
      .from('media_items')
      .select('*')
      .order('createdAt', { ascending: false });

    console.timeEnd('supabase-fetch-items');

    if (error) {
      console.error('[SupabaseSync] Error loading items:', error);
      // Silent fallback - table doesn't exist or other error
      return [];
    }

    // Convert dates back to Date objects
    const items = (data || []).map((item: any) => ({
      ...item,
      createdAt: new Date(item.createdAt),
      updatedAt: new Date(item.updatedAt),
    }));

    console.log('[SupabaseSync] Loaded', items.length, 'items from Supabase');
    return items;
  } catch (error) {
    console.timeEnd('supabase-fetch-items');
    console.error('[SupabaseSync] Load error:', error);
    // Silent fallback - any error
    return [];
  }
}

// Load collections from Supabase (read-only)
export async function loadCollections(): Promise<Collection[]> {
  console.time('supabase-fetch-collections');
  
  if (!supabase) {
    console.timeEnd('supabase-fetch-collections');
    // Silent fallback - Supabase not configured
    return [];
  }

  try {
    const { data, error } = await supabase
      .from('collections')
      .select('*')
      .order('createdAt', { ascending: false });

    console.timeEnd('supabase-fetch-collections');

    if (error) {
      console.error('[SupabaseSync] Error loading collections:', error);
      // Silent fallback - table doesn't exist or other error
      return [];
    }

    const collections = (data || []).map((collection: any) => ({
      ...collection,
      createdAt: new Date(collection.createdAt),
    }));

    console.log('[SupabaseSync] Loaded', collections.length, 'collections from Supabase');
    return collections;
  } catch (error) {
    console.timeEnd('supabase-fetch-collections');
    console.error('[SupabaseSync] Load error:', error);
    // Silent fallback - any error
    return [];
  }
}

// Legacy write functions - kept for compatibility but no longer used
// All writes now go through server-side APIs with authentication
export async function syncMediaItems(items: MediaItem[]): Promise<void> {
  console.warn('[SupabaseSync] syncMediaItems is deprecated. Use server-side API instead.');
  // No-op - writes now go through /api/admin/add-item
}

export async function syncCollections(collections: Collection[]): Promise<void> {
  console.warn('[SupabaseSync] syncCollections is deprecated. Use server-side API instead.');
  // No-op - writes should go through server-side API
}

export async function deleteMediaItem(id: string): Promise<void> {
  console.warn('[SupabaseSync] deleteMediaItem is deprecated. Use server-side API instead.');
  // No-op - deletes now go through /api/admin/delete-item
}
