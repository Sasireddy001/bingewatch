import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const HERO_BLOB_KEY = 'admin/hero-items.json';
const MAX_HERO_ITEMS = 6;

// Get hero items
export async function GET() {
  try {
    const token = process.env.NEXT_PUBLIC_BLOB_READ_WRITE_TOKEN || process.env.BLOB_READ_WRITE_TOKEN || '';
    if (!token) {
      return NextResponse.json({ error: 'Blob storage not configured' }, { status: 500 });
    }

    // Try to get existing hero items using API route
    try {
      const response = await fetch(`/api/blob/get?key=${encodeURIComponent(HERO_BLOB_KEY)}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.data) {
          const parsed = JSON.parse(data.data);
          return NextResponse.json({ heroItems: parsed.heroItems || [] });
        }
      }
    } catch (error) {
      // If blob doesn't exist, return empty array
      console.log('[Hero] No existing hero items found');
    }

    return NextResponse.json({ heroItems: [] });
  } catch (error) {
    console.error('[Hero] Error getting hero items:', error);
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

    // Save new hero items using API route
    const content = JSON.stringify({ heroItems }, null, 2);
    const blob = new Blob([content], { type: 'application/json' });

    const response = await fetch(`/api/blob/put?key=${encodeURIComponent(HERO_BLOB_KEY)}&access=public&allowOverwrite=true`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: blob,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to save hero items');
    }

    return NextResponse.json({ success: true, heroItems });
  } catch (error) {
    console.error('[Hero] Error updating hero items:', error);
    return NextResponse.json({ error: 'Failed to update hero items' }, { status: 500 });
  }
}
