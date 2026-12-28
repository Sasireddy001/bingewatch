import { NextRequest, NextResponse } from 'next/server';
import { put, list } from '@vercel/blob';

export const dynamic = 'force-dynamic';

const HERO_BLOB_KEY = 'admin/hero-items.json';

export async function POST(request: NextRequest) {
  try {
    const token = process.env.NEXT_PUBLIC_BLOB_READ_WRITE_TOKEN || process.env.BLOB_READ_WRITE_TOKEN || '';
    if (!token) {
      return NextResponse.json({ error: 'Blob storage not configured' }, { status: 500 });
    }

    // Get all catalog overrides to find item IDs
    const { blobs: overrideBlobs } = await list({ prefix: 'catalog/overrides/', token });
    const { blobs: itemBlobs } = await list({ prefix: 'catalog/items/', token });
    
    // Combine both sources to get all item IDs
    const overrideIds = overrideBlobs.map(blob => blob.pathname.replace('catalog/overrides/', '').replace('.json', ''));
    const itemIds = itemBlobs.map(blob => blob.pathname.replace('catalog/items/', '').replace('.json', ''));
    
    // Combine and deduplicate
    const allItemIds = [...new Set([...overrideIds, ...itemIds])];
    
    if (allItemIds.length === 0) {
      return NextResponse.json({ error: 'No items found in catalog' }, { status: 400 });
    }

    // Take the first 2 items
    const heroItems = allItemIds.slice(0, 2);

    // Save to hero blob
    const content = JSON.stringify({ heroItems }, null, 2);
    const blob = new Blob([content], { type: 'application/json' });

    await put(HERO_BLOB_KEY, blob, {
      access: 'public',
      addRandomSuffix: false,
      allowOverwrite: true,
      token,
    });

    return NextResponse.json({ 
      success: true, 
      heroItems,
      message: `Added ${heroItems.length} items to hero section` 
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to add items to hero: ' + (error instanceof Error ? error.message : 'Unknown error') }, { status: 500 });
  }
}
