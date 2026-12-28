import { NextRequest, NextResponse } from 'next/server';
import { list, del } from '@vercel/blob';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const token = process.env.NEXT_PUBLIC_BLOB_READ_WRITE_TOKEN || process.env.BLOB_READ_WRITE_TOKEN || '';
    if (!token) {
      return NextResponse.json({ error: 'Blob storage not configured' }, { status: 500 });
    }

    // Items to keep (by title)
    const itemsToKeep = ['Fight Club', 'Attack on Titan'].map(s => s.toLowerCase());
    
    console.log('[Clear All Except] Keeping items with titles:', itemsToKeep);

    // Get all override blobs
    const { blobs } = await list({ prefix: 'admin/overrides/', token });
    
    let deletedCount = 0;
    const deletedItems: string[] = [];
    const keptItems: string[] = [];

    for (const blob of blobs) {
      try {
        // Fetch the item data to check title
        const response = await fetch(blob.url);
        const data = await response.json();
        
        // Check if this item should be kept
        const shouldKeep = itemsToKeep.some(keepTitle => 
          data.title && data.title.toLowerCase().includes(keepTitle)
        );
        
        if (shouldKeep) {
          keptItems.push(data.title || blob.pathname);
          console.log(`[Clear All Except] Keeping: ${data.title}`);
        } else {
          // Delete this blob
          await del([blob.pathname], { token });
          deletedCount++;
          deletedItems.push(data.title || blob.pathname);
          console.log(`[Clear All Except] Deleted: ${data.title}`);
        }
      } catch (error) {
        console.error(`Failed to process blob ${blob.pathname}:`, error);
      }
    }

    return NextResponse.json({
      success: true,
      deletedCount,
      deletedItems,
      keptItems,
      message: `Deleted ${deletedCount} items. Kept ${keptItems.length} items (Fight Club, Attack on Titan).`,
    });
  } catch (error) {
    console.error('Error clearing items:', error);
    return NextResponse.json({ error: 'Failed to clear items' }, { status: 500 });
  }
}
