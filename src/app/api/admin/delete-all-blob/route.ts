import { NextRequest, NextResponse } from 'next/server';
import { list, del } from '@vercel/blob';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const token = process.env.NEXT_PUBLIC_BLOB_READ_WRITE_TOKEN || process.env.BLOB_READ_WRITE_TOKEN || '';
    if (!token) {
      return NextResponse.json({ error: 'Blob storage not configured' }, { status: 500 });
    }

    console.log('[Delete All Blob] Starting to delete all blob data...');

    // Get all override blobs
    const { blobs } = await list({ prefix: 'admin/overrides/', token });
    console.log(`[Delete All Blob] Found ${blobs.length} blobs to delete`);
    
    let deletedCount = 0;
    const deletedBlobs: string[] = [];
    const errors: string[] = [];

    for (const blob of blobs) {
      try {
        await del([blob.pathname], { token });
        deletedCount++;
        deletedBlobs.push(blob.pathname);
        console.log(`[Delete All Blob] Deleted: ${blob.pathname}`);
      } catch (error) {
        console.error(`[Delete All Blob] Failed to delete ${blob.pathname}:`, error);
        errors.push(blob.pathname);
      }
    }

    // Also try to delete hero items blob if it exists
    try {
      const heroBlobs = await list({ prefix: 'admin/hero-items.json', token });
      if (heroBlobs.blobs.length > 0) {
        await del(['admin/hero-items.json'], { token });
        deletedCount++;
        deletedBlobs.push('admin/hero-items.json');
        console.log('[Delete All Blob] Deleted hero items blob');
      }
    } catch (error) {
      console.log('[Delete All Blob] No hero items blob to delete');
    }

    console.log(`[Delete All Blob] Deleted ${deletedCount} blobs total`);

    return NextResponse.json({
      success: true,
      deletedCount,
      deletedBlobs,
      errors,
      message: `Deleted ${deletedCount} blob files. All poster URLs, banner URLs, and exported data have been removed.`,
    });
  } catch (error) {
    console.error('[Delete All Blob] Error:', error);
    return NextResponse.json({ error: 'Failed to delete blob data' }, { status: 500 });
  }
}
