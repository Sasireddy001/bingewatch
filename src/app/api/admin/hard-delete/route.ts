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

    console.log('[HARD DELETE] Starting immediate hard delete of all blob data...');

    // Get all override blobs
    const { blobs } = await list({ prefix: 'admin/overrides/', token });
    console.log(`[HARD DELETE] Found ${blobs.length} blobs to delete`);
    
    let deletedCount = 0;
    const deletedBlobs: string[] = [];
    const errors: string[] = [];

    for (const blob of blobs) {
      try {
        await del([blob.pathname], { token });
        deletedCount++;
        deletedBlobs.push(blob.pathname);
        console.log(`[HARD DELETE] Deleted: ${blob.pathname}`);
      } catch (error) {
        console.error(`[HARD DELETE] Failed to delete ${blob.pathname}:`, error);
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
        console.log('[HARD DELETE] Deleted hero items blob');
      }
    } catch (error) {
      console.log('[HARD DELETE] No hero items blob to delete');
    }

    console.log(`[HARD DELETE] Hard delete complete. Deleted ${deletedCount} blobs total`);

    return NextResponse.json({
      success: true,
      deletedCount,
      deletedBlobs,
      errors,
      message: `HARD DELETE COMPLETE: Removed ${deletedCount} blob files. All data cleared.`,
    });
  } catch (error) {
    console.error('[HARD DELETE] Error:', error);
    return NextResponse.json({ error: 'Failed to hard delete blob data' }, { status: 500 });
  }
}
