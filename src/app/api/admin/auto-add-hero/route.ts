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

    // Get the catalog to find the first 2 items
    const catalogResponse = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/blob/get?key=admin/catalog.json`);
    let catalog: any = {};
    
    if (catalogResponse.ok) {
      const data = await catalogResponse.json();
      catalog = data.data || {};
    }

    const itemIds = Object.keys(catalog);
    
    if (itemIds.length === 0) {
      return NextResponse.json({ error: 'No items found in catalog' }, { status: 400 });
    }

    // Take the first 2 items
    const heroItems = itemIds.slice(0, 2);
    
    console.log('[Auto Add Hero] Adding items to hero:', heroItems);

    // Save to hero blob
    const content = JSON.stringify({ heroItems }, null, 2);
    const blob = new Blob([content], { type: 'application/json' });

    const result = await put(HERO_BLOB_KEY, blob, {
      access: 'public',
      addRandomSuffix: false,
      allowOverwrite: true,
      token,
    });

    console.log('[Auto Add Hero] Successfully saved hero items:', result.url);

    return NextResponse.json({ 
      success: true, 
      heroItems,
      message: `Added ${heroItems.length} items to hero section` 
    });
  } catch (error) {
    console.error('[Auto Add Hero] Error:', error);
    return NextResponse.json({ error: 'Failed to add items to hero' }, { status: 500 });
  }
}
