import { NextRequest, NextResponse } from 'next/server';
import { list, put, del } from '@vercel/blob';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const token = process.env.NEXT_PUBLIC_BLOB_READ_WRITE_TOKEN || process.env.BLOB_READ_WRITE_TOKEN || '';
    if (!token) {
      return NextResponse.json({ error: 'Blob storage not configured' }, { status: 500 });
    }

    // Get hero items to exclude
    const heroResponse = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/admin/hero`);
    const heroData = await heroResponse.json();
    const heroItemIds = heroData.heroItems || [];
    
    console.log('[Clear Images] Hero item IDs to exclude:', heroItemIds);

    // Get all override blobs
    const { blobs } = await list({ prefix: 'admin/overrides/', token });
    
    let clearedCount = 0;
    const clearedItems: string[] = [];
    const excludedItems: string[] = [];

    for (const blob of blobs) {
      const itemId = blob.pathname.replace('admin/overrides/', '').replace('.json', '');
      
      // Skip hero items
      if (heroItemIds.includes(itemId)) {
        excludedItems.push(itemId);
        continue;
      }

      try {
        // Fetch the item data
        const response = await fetch(blob.url);
        const data = await response.json();
        
        // Check if it has poster or banner to clear
        if (data.poster || data.banner) {
          // Clear poster and banner
          data.poster = '';
          data.banner = '';
          
          // Save back to blob
          const content = JSON.stringify(data, null, 2);
          const newBlob = new Blob([content], { type: 'application/json' });
          
          await put(blob.pathname, newBlob, {
            access: 'public',
            addRandomSuffix: false,
            allowOverwrite: true,
            token,
          });
          
          clearedCount++;
          clearedItems.push(itemId);
        }
      } catch (error) {
        console.error(`Failed to clear images for item ${itemId}:`, error);
      }
    }

    return NextResponse.json({
      success: true,
      clearedCount,
      clearedItems,
      excludedItems,
      message: `Cleared poster/banner from ${clearedCount} items. Excluded ${excludedItems.length} hero items.`,
    });
  } catch (error) {
    console.error('Error clearing images:', error);
    return NextResponse.json({ error: 'Failed to clear images' }, { status: 500 });
  }
}
