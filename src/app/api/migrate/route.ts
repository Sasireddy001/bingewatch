import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export async function POST() {
  if (!supabaseUrl || !supabaseAnonKey) {
    return NextResponse.json({ error: 'Supabase not configured' }, { status: 500 });
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey);

  try {
    // Import showcaseItems from mediaStore
    const { showcaseItemsForMigration, initialCollectionsForMigration } = await import('@/store/mediaStore');

    // Seed media_items
    const { error: itemsError } = await supabase
      .from('media_items')
      .upsert(showcaseItemsForMigration, { onConflict: 'id' });

    if (itemsError) {
      return NextResponse.json({ error: 'Failed to seed media_items', details: itemsError }, { status: 500 });
    }

    // Seed collections
    const { error: collectionsError } = await supabase
      .from('collections')
      .upsert(initialCollectionsForMigration, { onConflict: 'id' });

    if (collectionsError) {
      return NextResponse.json({ error: 'Failed to seed collections', details: collectionsError }, { status: 500 });
    }

    return NextResponse.json({ 
      success: true, 
      message: `Seeded ${showcaseItemsForMigration.length} items and ${initialCollectionsForMigration.length} collections` 
    });
  } catch (error) {
    return NextResponse.json({ error: 'Migration failed', details: error }, { status: 500 });
  }
}
