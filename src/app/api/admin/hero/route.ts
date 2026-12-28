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

    // Try to get existing hero items using list
    try {
      const { blobs } = await list({ prefix: HERO_BLOB_KEY, token });

      if (blobs.length > 0) {
        const response = await fetch(blobs[0].url);
        const text = await response.text();
        const data = JSON.parse(text);
        return NextResponse.json({ heroItems: data.heroItems || [] });
      } else {
        return NextResponse.json({ heroItems: [] });
      }
    } catch (listError) {
      return NextResponse.json({ heroItems: [] });
    }
  } catch (error) {
    return NextResponse.json({ heroItems: [] });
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

    // Save new hero items using put
    const content = JSON.stringify({ heroItems }, null, 2);
    const blob = new Blob([content], { type: 'application/json' });

    const result = await put(HERO_BLOB_KEY, blob, {
      access: 'public',
      addRandomSuffix: false,
      allowOverwrite: true,
      token,
    });

    return NextResponse.json({ success: true, heroItems });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update hero items' }, { status: 500 });
  }
}
