import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { MediaItem } from '@/types/media';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const BULK_IMPORT_ADMIN_TOKEN = process.env.BULK_IMPORT_ADMIN_TOKEN;

export async function POST(request: Request) {
  try {
    // Server-side authentication check
    if (!BULK_IMPORT_ADMIN_TOKEN) {
      console.error('[AddItem] BULK_IMPORT_ADMIN_TOKEN not configured');
      return NextResponse.json({ 
        error: 'Server configuration error',
        details: 'BULK_IMPORT_ADMIN_TOKEN not set'
      }, { status: 500 });
    }

    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.error('[AddItem] Missing or invalid authorization header');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    if (token !== BULK_IMPORT_ADMIN_TOKEN) {
      console.error('[AddItem] Unauthorized access attempt - invalid token');
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const item = await request.json();

    // Check if Supabase is configured
    if (!supabaseUrl || !supabaseAnonKey) {
      return NextResponse.json({ 
        error: 'Supabase not configured',
        details: 'NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY must be set'
      }, { status: 500 });
    }

    // Use service role key for server-side writes (bypasses RLS)
    const supabase = supabaseServiceKey 
      ? createClient(supabaseUrl, supabaseServiceKey)
      : createClient(supabaseUrl, supabaseAnonKey);

    // Insert item into Supabase
    const { error: insertError } = await supabase
      .from('media_items')
      .upsert({
        id: item.id,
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
        createdAt: item.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }, {
        onConflict: 'id'
      });

    if (insertError) {
      console.error('[AddItem] Error inserting item:', insertError);
      return NextResponse.json({ 
        error: 'Failed to insert item',
        details: insertError.message
      }, { status: 500 });
    }

    return NextResponse.json({ success: true, item });

  } catch (error) {
    console.error('[AddItem] Unexpected error:', error);
    return NextResponse.json({ 
      error: 'Unexpected error during item addition',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
