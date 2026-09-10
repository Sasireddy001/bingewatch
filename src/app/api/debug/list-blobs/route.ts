import { NextResponse } from 'next/server';
import { list } from '@vercel/blob';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    console.log('[BlobList] Attempting to list blobs...');
    console.log('[BlobList] BLOB_READ_WRITE_TOKEN present:', !!process.env.BLOB_READ_WRITE_TOKEN);
    
    const { blobs } = await list({ prefix: 'audio' });
    
    return NextResponse.json({
      success: true,
      count: blobs.length,
      blobs: blobs.map(b => ({
        pathname: b.pathname,
        size: b.size,
        uploadedAt: b.uploadedAt,
        contentType: b.contentType,
      })),
    });
  } catch (error: any) {
    console.error('[BlobList] Error:', error);
    return NextResponse.json({
      success: false,
      error: error.message,
      stack: error.stack,
    }, { status: 500 });
  }
}
