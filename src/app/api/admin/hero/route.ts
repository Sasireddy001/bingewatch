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
      console.error('[Hero API] No token found');
      return NextResponse.json({ error: 'Blob storage not configured' }, { status: 500 });
    }

    console.log('[Hero API] Fetching hero items with key:', HERO_BLOB_KEY);

    // Try to get existing hero items using list
    try {
      const { blobs } = await list({ prefix: HERO_BLOB_KEY, token });
      console.log('[Hero API] Found blobs:', blobs.length);
      console.log('[Hero API] Blob details:', blobs.map(b => ({ pathname: b.pathname, url: b.url })));

      if (blobs.length > 0) {
        const response = await fetch(blobs[0].url);
        const text = await response.text();
        console.log('[Hero API] Blob content (text):', text);
        const data = JSON.parse(text);
        console.log('[Hero API] Parsed data:', data);
        return NextResponse.json({ heroItems: data.heroItems || [] });
      } else {
        console.log('[Hero API] No hero items blob found, returning empty array');
        return NextResponse.json({ heroItems: [] });
      }
    } catch (listError) {
      // If list fails, return empty array
      console.log('[Hero API] List failed, returning empty array:', listError);
      return NextResponse.json({ heroItems: [] });
    }
  } catch (error) {
    console.error('[Hero API] Error getting hero items:', error);
    return NextResponse.json({ heroItems: [] });
  }
}

// Update hero items
export async function POST(request: NextRequest) {
  try {
    const { heroItems } = await request.json();
    console.log('[Hero API POST] Received hero items:', heroItems);

    if (!Array.isArray(heroItems)) {
      console.error('[Hero API POST] heroItems is not an array');
      return NextResponse.json({ error: 'heroItems must be an array' }, { status: 400 });
    }

    if (heroItems.length > MAX_HERO_ITEMS) {
      console.error('[Hero API POST] Too many hero items');
      return NextResponse.json({ error: `Maximum ${MAX_HERO_ITEMS} hero items allowed` }, { status: 400 });
    }

    const token = process.env.NEXT_PUBLIC_BLOB_READ_WRITE_TOKEN || process.env.BLOB_READ_WRITE_TOKEN || '';
    if (!token) {
      console.error('[Hero API POST] No token found');
      return NextResponse.json({ error: 'Blob storage not configured' }, { status: 500 });
    }

    console.log('[Hero API POST] Saving hero items to blob:', HERO_BLOB_KEY);

    // Save new hero items using put
    const content = JSON.stringify({ heroItems }, null, 2);
    console.log('[Hero API POST] Content to save:', content);
    const blob = new Blob([content], { type: 'application/json' });

    const result = await put(HERO_BLOB_KEY, blob, {
      access: 'public',
      addRandomSuffix: false,
      allowOverwrite: true,
      token,
    });

    console.log('[Hero API POST] Blob put result:', result);
    console.log('[Hero API POST] Successfully saved hero items to:', result.url);
    return NextResponse.json({ success: true, heroItems });
  } catch (error) {
    console.error('[Hero API POST] Error updating hero items:', error);
    return NextResponse.json({ error: 'Failed to update hero items' }, { status: 500 });
  }
}
