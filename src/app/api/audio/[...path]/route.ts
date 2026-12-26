import { NextRequest, NextResponse } from 'next/server';
import { get } from '@vercel/blob';
import { validateSession } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const startTime = Date.now();

  try {
    const { path } = await params;

    // Validate path to prevent traversal attacks
    const pathString = path.join('/');
    const sanitizedPath = pathString.replace(/\.\./g, '').replace(/\\/g, '/');
    if (sanitizedPath !== pathString) {
      console.error('[AudioProxy] Invalid path detected:', pathString);
      return NextResponse.json({ error: 'Invalid path' }, { status: 400 });
    }

    console.log('[AudioProxy] Request received:', {
      url: request.url,
      path: sanitizedPath,
      method: request.method,
      headers: {
        range: request.headers.get('range'),
        'user-agent': request.headers.get('user-agent'),
        'accept': request.headers.get('accept'),
      },
    });

    // Prepend "audio/" to the path for Vercel Blob storage
    const blobPath = `audio/${sanitizedPath}`;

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

    const getStartTime = Date.now();

    // Use Vercel Blob's get function to fetch the blob
    const result = await get(blobPath, { access: 'private' });

    const getDuration = Date.now() - getStartTime;

    console.log('[AudioProxy] Blob fetch completed:', {
      statusCode: result?.statusCode,
      duration: getDuration + 'ms',
    });

    if (!result || result.statusCode !== 200) {
      console.error('[AudioProxy] Failed to fetch blob');
      return NextResponse.json({ error: 'Failed to fetch blob' }, { status: 404 });
    }

    // Return the stream directly as shown in Vercel documentation
    const totalDuration = Date.now() - startTime;

    console.log('[AudioProxy] Response sent:', {
      totalDuration: totalDuration + 'ms',
      contentType: result.blob.contentType,
      streamType: 'ReadableStream',
    });

    // Return the stream directly for better HTML5 audio compatibility
    return new NextResponse(result.stream, {
      headers: {
        'Content-Type': result.blob.contentType || 'audio/mpeg',
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Accept-Ranges': 'bytes',
      },
    });
  } catch (error: any) {
    console.error('[AudioProxy] Error:', error);
    return NextResponse.json({
      error: 'Failed to fetch audio',
    }, { status: 500 });
  }
}
