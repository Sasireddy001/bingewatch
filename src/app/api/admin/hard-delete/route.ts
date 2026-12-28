import { NextRequest, NextResponse } from 'next/server';
import { list, del } from '@vercel/blob';

export const dynamic = 'force-dynamic';

// Simple GET endpoint for hard delete - no confirmation required
export async function GET() {
  try {
    const token = process.env.NEXT_PUBLIC_BLOB_READ_WRITE_TOKEN || process.env.BLOB_READ_WRITE_TOKEN || '';
    if (!token) {
      return NextResponse.json({ error: 'Blob storage not configured' }, { status: 500 });
    }

    // Get all catalog overrides (where item details and image links are stored)
    const { blobs: overrideBlobs } = await list({ prefix: 'catalog/overrides/', token });
    
    // Get all catalog items
    const { blobs: itemBlobs } = await list({ prefix: 'catalog/items/', token });
    
    const allBlobs = [...overrideBlobs, ...itemBlobs];
    
    let deletedCount = 0;
    const deletedBlobs: string[] = [];
    const errors: string[] = [];

    for (const blob of allBlobs) {
      try {
        await del([blob.pathname], { token });
        deletedCount++;
        deletedBlobs.push(blob.pathname);
      } catch (error) {
        errors.push(blob.pathname);
      }
    }

    // Also delete hero items blob
    try {
      const heroBlobs = await list({ prefix: 'admin/hero-items.json', token });
      if (heroBlobs.blobs.length > 0) {
        await del(['admin/hero-items.json'], { token });
        deletedCount++;
        deletedBlobs.push('admin/hero-items.json');
      }
    } catch (error) {
      // Ignore if hero blob doesn't exist
    }

    return NextResponse.json({
      success: true,
      deletedCount,
      deletedBlobs,
      errors,
      message: `HARD DELETE COMPLETE: Removed ${deletedCount} blob files. All item data cleared.`,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to hard delete blob data' }, { status: 500 });
  }
}
