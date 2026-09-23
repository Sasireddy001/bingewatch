import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { MediaItem } from '@/types/media';
import { validateSession } from '@/lib/session';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

interface ImportItem {
  title: string;
  originalTitle?: string;
  description: string;
  type: 'movie' | 'anime' | 'series' | 'game' | 'music';
  category: string;
  genres: string[];
  poster: string;
  banner: string;
  releaseYear: number;
  releaseDate?: string;
  status: 'watching' | 'playing' | 'completed' | 'planned' | 'dropped';
  personalRating?: number;
  personalReview?: string;
  whyItMattered?: string;
  isFavorite: boolean;
  runtime?: number;
  platform?: string;
  language?: string;
  tags: string[];
  collections: string[];
  providerMetadata?: any;
  watchHistory?: any[];
}

interface ImportResult {
  success: boolean;
  itemsAdded: number;
  itemsSkipped: number;
  itemsFailed: number;
  duplicates: Array<{ title: string; releaseYear: number; type: string }>;
  errors: Array<{ title: string; error: string }>;
}

export async function POST(request: Request) {
  try {
    // Server-side authentication check using session validation
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.error('[BulkImport] Missing or invalid authorization header');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    const sessionValidation = await validateSession(token);
    
    if (!sessionValidation.valid) {
      console.error('[BulkImport] Unauthorized access attempt - invalid or expired session');
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const items = await request.json();

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'Invalid items array' }, { status: 400 });
    }

    // Check if Supabase is configured
    if (!supabaseUrl || !supabaseAnonKey) {
      return NextResponse.json({ 
        error: 'Supabase not configured',
        details: 'NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY must be set'
      }, { status: 500 });
    }

    // Use service role key for server-side writes (bypasses RLS)
    // Service role key is REQUIRED for production security
    if (!supabaseServiceKey) {
      console.error('[BulkImport] SUPABASE_SERVICE_ROLE_KEY not configured');
      return NextResponse.json({ 
        error: 'Server configuration error',
        details: 'SUPABASE_SERVICE_ROLE_KEY not set'
      }, { status: 500 });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Step 1: Load existing items from Supabase for duplicate detection
    const { data: existingSupabaseItems, error: loadError } = await supabase
      .from('media_items')
      .select('id, title, releaseYear, type');

    if (loadError) {
      console.error('[BulkImport] Error loading existing items:', loadError);
      return NextResponse.json({ 
        error: 'Failed to load existing items from Supabase',
        details: loadError.message
      }, { status: 500 });
    }

    // Step 2: Load showcase items for duplicate detection
    const { showcaseItemsForMigration } = await import('@/store/mediaStore');
    const showcaseItems = showcaseItemsForMigration || [];

    // Step 3: Build combined existing items set
    const existingItems = new Map<string, { title: string; releaseYear: number; type: string }>();
    
    // Add Supabase items
    (existingSupabaseItems || []).forEach((item: any) => {
      const key = `${item.title.toLowerCase()}-${item.releaseYear}-${item.type}`;
      existingItems.set(key, {
        title: item.title,
        releaseYear: item.releaseYear,
        type: item.type
      });
    });

    // Add showcase items
    showcaseItems.forEach((item: MediaItem) => {
      const key = `${item.title.toLowerCase()}-${item.releaseYear}-${item.type}`;
      existingItems.set(key, {
        title: item.title,
        releaseYear: item.releaseYear,
        type: item.type
      });
    });

    // Step 4: Filter duplicates and prepare for import
    const itemsToImport: ImportItem[] = [];
    const duplicates: Array<{ title: string; releaseYear: number; type: string }> = [];

    items.forEach((item: ImportItem) => {
      const key = `${item.title.toLowerCase()}-${item.releaseYear}-${item.type}`;
      if (existingItems.has(key)) {
        duplicates.push({
          title: item.title,
          releaseYear: item.releaseYear,
          type: item.type
        });
      } else {
        itemsToImport.push(item);
      }
    });

    if (itemsToImport.length === 0) {
      return NextResponse.json({
        success: false,
        itemsAdded: 0,
        itemsSkipped: items.length,
        itemsFailed: 0,
        duplicates,
        errors: [],
        message: 'All items are duplicates'
      });
    }

    // Step 5: Validate each item structure
    const validationErrors: Array<{ title: string; error: string }> = [];
    const validItems: ImportItem[] = [];

    itemsToImport.forEach((item) => {
      const errors: string[] = [];

      if (!item.title || typeof item.title !== 'string') {
        errors.push('Invalid title');
      }
      if (!item.type || !['movie', 'anime', 'series', 'game', 'music'].includes(item.type)) {
        errors.push('Invalid type');
      }
      if (!item.releaseYear || typeof item.releaseYear !== 'number') {
        errors.push('Invalid release year');
      }
      if (!item.status || !['watching', 'playing', 'completed', 'planned', 'dropped'].includes(item.status)) {
        errors.push('Invalid status');
      }
      if (!item.poster || typeof item.poster !== 'string') {
        errors.push('Invalid poster URL');
      }
      if (!item.banner || typeof item.banner !== 'string') {
        errors.push('Invalid banner URL');
      }

      if (errors.length > 0) {
        validationErrors.push({
          title: item.title,
          error: errors.join(', ')
        });
      } else {
        validItems.push(item);
      }
    });

    if (validItems.length === 0) {
      return NextResponse.json({
        success: false,
        itemsAdded: 0,
        itemsSkipped: items.length,
        itemsFailed: items.length,
        duplicates,
        errors: validationErrors,
        message: 'All items failed validation'
      });
    }

    // Step 6: Insert items into Supabase with per-item tracking
    const insertErrors: Array<{ title: string; error: string }> = [];
    let itemsAdded = 0;

    for (const item of validItems) {
      try {
        const newItem = {
          id: `user-${crypto.randomUUID()}`,
          title: item.title,
          description: item.description || '',
          type: item.type,
          category: item.category || '',
          genres: item.genres || [],
          poster: item.poster,
          banner: item.banner,
          releaseYear: item.releaseYear,
          status: item.status,
          personalRating: item.personalRating,
          personalReview: item.personalReview || '',
          whyItMattered: item.whyItMattered || '',
          isFavorite: item.isFavorite || false,
          language: item.language || 'English',
          runtime: item.runtime,
          tags: item.tags || [],
          collections: item.collections || [],
          watchHistory: item.watchHistory || [],
          providerMetadata: item.providerMetadata || null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        const { error: insertError } = await supabase
          .from('media_items')
          .insert(newItem);

        if (insertError) {
          console.error('[BulkImport] Error inserting item:', item.title, insertError);
          insertErrors.push({
            title: item.title,
            error: insertError.message
          });
        } else {
          itemsAdded++;
        }
      } catch (error) {
        console.error('[BulkImport] Exception inserting item:', item.title, error);
        insertErrors.push({
          title: item.title,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    const itemsFailed = validationErrors.length + insertErrors.length;
    const itemsSkipped = duplicates.length;

    const result: ImportResult = {
      success: itemsAdded > 0,
      itemsAdded,
      itemsSkipped,
      itemsFailed,
      duplicates,
      errors: [...validationErrors, ...insertErrors]
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('[BulkImport] Unexpected error:', error);
    return NextResponse.json({ 
      error: 'Unexpected error during bulk import',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
