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
      return NextResponse.json({ error: 'Invalid path' }, { status: 400 });
    }

    // Prepend "audio/" to the path for Vercel Blob storage
    const blobPath = `audio/${sanitizedPath}`;

    const storeId = process.env.NEXT_PUBLIC_BLOB_STORE_ID || process.env.BLOB_STORE_ID;
    const token = process.env.NEXT_PUBLIC_BLOB_READ_WRITE_TOKEN || process.env.BLOB_READ_WRITE_TOKEN;

    if (!storeId) {
      return NextResponse.json({ error: 'BLOB_STORE_ID is missing' }, { status: 500 });
    }

    if (!token) {
      return NextResponse.json({ error: 'BLOB_READ_WRITE_TOKEN is missing' }, { status: 500 });
    }

    // Use Vercel Blob's get function to fetch the blob
    const result = await get(blobPath, { access: 'public', token });

    if (!result || result.statusCode !== 200) {
      return NextResponse.json({ error: 'Failed to fetch blob' }, { status: 404 });
    }

    // Return the stream directly for better HTML5 audio compatibility
    return new NextResponse(result.stream, {
      headers: {
        'Content-Type': result.blob.contentType || 'audio/mpeg',
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Accept-Ranges': 'bytes',
      },
    });
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to fetch audio',
    }, { status: 500 });
  }
}
