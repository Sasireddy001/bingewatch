import { NextRequest, NextResponse } from 'next/server';
import { list, del } from '@vercel/blob';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const token = process.env.NEXT_PUBLIC_BLOB_READ_WRITE_TOKEN || process.env.BLOB_READ_WRITE_TOKEN || '';
    if (!token) {
      return NextResponse.json({ error: 'Blob storage not configured' }, { status: 500 });
    }

    // Get all catalog overrides and items
    const { blobs: overrideBlobs } = await list({ prefix: 'catalog/overrides/', token });
    const { blobs: itemBlobs } = await list({ prefix: 'catalog/items/', token });
    
    // Get the catalog to check which items exist
    const catalogResponse = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/blob/get?key=admin/catalog.json`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    
    let catalog: any = {};
    if (catalogResponse.ok) {
      const data = await catalogResponse.json();
      catalog = data.data || {};
    }

    const existingItemIds = new Set(Object.keys(catalog));
    const orphanedBlobs: string[] = [];
    const deletedBlobs: string[] = [];

    // Check each override blob
    for (const blob of overrideBlobs) {
      const blobId = blob.pathname.replace('catalog/overrides/', '').replace('.json', '');
      
      // If the item doesn't exist in the catalog, it's orphaned
      if (!existingItemIds.has(blobId)) {
        orphanedBlobs.push(blob.pathname);
      }
    }

    // Check each item blob
    for (const blob of itemBlobs) {
      const blobId = blob.pathname.replace('catalog/items/', '').replace('.json', '');
      
      // If the item doesn't exist in the catalog, it's orphaned
      if (!existingItemIds.has(blobId)) {
        orphanedBlobs.push(blob.pathname);
      }
    }

    // Delete orphaned blobs
    for (const blobPath of orphanedBlobs) {
      try {
        await del([blobPath], { token });
        deletedBlobs.push(blobPath);
      } catch (error) {
        console.error(`Failed to delete orphaned blob ${blobPath}:`, error);
      }
    }

    return NextResponse.json({
      success: true,
      orphanedFound: orphanedBlobs.length,
      deleted: deletedBlobs.length,
      deletedBlobs,
      message: `Found ${orphanedBlobs.length} orphaned blobs and deleted ${deletedBlobs.length}`,
    });
  } catch (error) {
    console.error('Error cleaning up orphaned blobs:', error);
    return NextResponse.json({ error: 'Failed to cleanup orphaned blobs' }, { status: 500 });
  }
}
