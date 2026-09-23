import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { MediaItem } from '@/types/media';
import { validateSession } from '@/lib/session';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export async function POST(request: Request) {
  try {
    // Server-side authentication check using session validation
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.error('[AddItem] Missing or invalid authorization header');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const sessionValidation = await validateSession(token);
    
    if (!sessionValidation.valid) {
      console.error('[AddItem] Unauthorized access attempt - invalid or expired session');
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
    // Service role key is REQUIRED for production security
    if (!supabaseServiceKey) {
      console.error('[AddItem] SUPABASE_SERVICE_ROLE_KEY not configured');
      return NextResponse.json({ 
        error: 'Server configuration error',
        details: 'SUPABASE_SERVICE_ROLE_KEY not set'
      }, { status: 500 });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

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
