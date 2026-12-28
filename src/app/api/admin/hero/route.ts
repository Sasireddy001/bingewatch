import { NextRequest, NextResponse } from 'next/server';
import { put, list } from '@vercel/blob';

export const dynamic = 'force-dynamic';

const HERO_BLOB_KEY = 'admin/hero-items.json';
const MAX_HERO_ITEMS = 8;

// Get hero items
export async function GET() {
  try {
    const token = process.env.NEXT_PUBLIC_BLOB_READ_WRITE_TOKEN || process.env.BLOB_READ_WRITE_TOKEN || '';
    if (!token) {
      return NextResponse.json({ error: 'Blob storage not configured' }, { status: 500 });
    }

    console.log('[Hero API] Fetching hero items with key:', HERO_BLOB_KEY);

    // Try to get existing hero items using list
    try {
      const { blobs } = await list({ prefix: HERO_BLOB_KEY, token });
      console.log('[Hero API] Found blobs:', blobs.length);

      if (blobs.length > 0) {
        const response = await fetch(blobs[0].url);
        const data = await response.json();
        console.log('[Hero API] Parsed data:', data);
        return NextResponse.json({ heroItems: data.heroItems || [] });
      }
    } catch (error) {
      // If blob doesn't exist, return empty array
      console.log('[Hero API] No existing hero items found:', error);
    }

    return NextResponse.json({ heroItems: [] });
  } catch (error) {
    console.error('[Hero API] Error getting hero items:', error);
    return NextResponse.json({ error: 'Failed to get hero items' }, { status: 500 });
  }
}

// Update hero items
export async function POST(request: NextRequest) {
  try {
    const { heroItems } = await request.json();

    if (!Array.isArray(heroItems)) {
      return NextResponse.json({ error: 'heroItems must be an array' }, { status: 400 });
    }

    if (heroItems.length > MAX_HERO_ITEMS) {
      return NextResponse.json({ error: `Maximum ${MAX_HERO_ITEMS} hero items allowed` }, { status: 400 });
    }

    const token = process.env.NEXT_PUBLIC_BLOB_READ_WRITE_TOKEN || process.env.BLOB_READ_WRITE_TOKEN || '';
    if (!token) {
      return NextResponse.json({ error: 'Blob storage not configured' }, { status: 500 });
    }

    console.log('[Hero API] Saving hero items:', heroItems);

    // Save new hero items using put
    const content = JSON.stringify({ heroItems }, null, 2);
    const blob = new Blob([content], { type: 'application/json' });

    await put(HERO_BLOB_KEY, blob, {
      access: 'public',
      addRandomSuffix: false,
      allowOverwrite: true,
      token,
    });

    console.log('[Hero API] Successfully saved hero items');
    return NextResponse.json({ success: true, heroItems });
  } catch (error) {
    console.error('[Hero API] Error updating hero items:', error);
    return NextResponse.json({ error: 'Failed to update hero items' }, { status: 500 });
  }
}
