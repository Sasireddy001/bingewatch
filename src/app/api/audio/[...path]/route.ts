import { NextRequest, NextResponse } from 'next/server';
import { get } from '@vercel/blob';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path } = await params;
    const pathString = path.join('/');
    
    console.log('[AudioProxy] Full request URL:', request.url);
    console.log('[AudioProxy] Path array:', path);
    console.log('[AudioProxy] Path string:', pathString);
    
    // Prepend "audio/" to the path for Vercel Blob storage
    const blobPath = `audio/${pathString}`;
    
    console.log('[AudioProxy] Blob path:', blobPath);
    console.log('[AudioProxy] BLOB_STORE_ID:', process.env.BLOB_STORE_ID);
    console.log('[AudioProxy] Has BLOB_READ_WRITE_TOKEN:', !!process.env.BLOB_READ_WRITE_TOKEN);

    if (!process.env.BLOB_STORE_ID) {
      console.error('[AudioProxy] BLOB_STORE_ID is missing');
      return NextResponse.json({ error: 'BLOB_STORE_ID is missing' }, { status: 500 });
    }

    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      console.error('[AudioProxy] BLOB_READ_WRITE_TOKEN is missing');
      return NextResponse.json({ error: 'BLOB_READ_WRITE_TOKEN is missing' }, { status: 500 });
    }

    // Use Vercel Blob's get function to fetch the blob
    const blob = await get(blobPath);
    
    console.log('[AudioProxy] Blob fetched:', {
      size: blob.size,
      uploadedAt: blob.uploadedAt,
    });

    // Return the blob with proper headers
    return new NextResponse(blob, {
      headers: {
        'Content-Type': blob.type || 'audio/mpeg',
        'Content-Length': blob.size.toString(),
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Accept-Ranges': 'bytes',
      },
    });
  } catch (error: any) {
    console.error('[AudioProxy] Error:', error);
    return NextResponse.json({ 
      error: error.message, 
      stack: error.stack,
      details: error.toString(),
    }, { status: 500 });
  }
}
