import { createClient } from '@supabase/supabase-js';
import { MediaItem, Collection } from '@/types/media';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

let supabase: any = null;

if (supabaseUrl && supabaseAnonKey) {
  supabase = createClient(supabaseUrl, supabaseAnonKey);
}

// Sync media items to/from Supabase
export async function syncMediaItems(items: MediaItem[]): Promise<void> {
  if (!supabase) {
    // Silent fallback - Supabase not configured
    return;
  }

  try {
    // Upsert all items
    for (const item of items) {
      const { error } = await supabase
        .from('media_items')
        .upsert({
          id: item.id,
          title: item.title,
          description: item.description,
          type: item.type,
          category: item.category,
          genres: item.genres,
          poster: item.poster,
          banner: item.banner,
          releaseYear: item.releaseYear,
          status: item.status,
          personalRating: item.personalRating,
          personalReview: item.personalReview,
          whyItMattered: item.whyItMattered,
          isFavorite: item.isFavorite,
          language: item.language,
          runtime: item.runtime,
          tags: item.tags,
          collections: item.collections,
          watchHistory: item.watchHistory,
          providerMetadata: item.providerMetadata,
          createdAt: item.createdAt,
          updatedAt: item.updatedAt,
        }, {
          onConflict: 'id'
        });

      if (error) {
        // Silent fallback - table doesn't exist or other error
        return;
      }
    }
  } catch (error) {
    // Silent fallback - any error
  }
}

// Load media items from Supabase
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

// Sync collections to/from Supabase
export async function syncCollections(collections: Collection[]): Promise<void> {
  if (!supabase) {
    // Silent fallback - Supabase not configured
    return;
  }

  try {
    for (const collection of collections) {
      const { error } = await supabase
        .from('collections')
        .upsert({
          id: collection.id,
          name: collection.name,
          description: collection.description,
          color: collection.color,
          createdAt: collection.createdAt,
        }, {
          onConflict: 'id'
        });

      if (error) {
        // Silent fallback - table doesn't exist or other error
        return;
      }
    }
  } catch (error) {
    // Silent fallback - any error
  }
}

// Delete a media item from Supabase
export async function deleteMediaItem(id: string): Promise<void> {
  if (!supabase) {
    // Silent fallback - Supabase not configured
    return;
  }

  try {
    const { error } = await supabase
      .from('media_items')
      .delete()
      .eq('id', id);

    if (error) {
      // Silent fallback - table doesn't exist or other error
      return;
    }
  } catch (error) {
    // Silent fallback - any error
  }
}

// Load collections from Supabase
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
