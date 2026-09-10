import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path } = await params;
    const pathString = path.join('/');
    console.log('[AudioProxy] Requesting audio:', pathString);

    // Construct the private blob URL
    const blobUrl = `https://${process.env.BLOB_STORE_ID}.private.blob.vercel-storage.com/${pathString}`;

    console.log('[AudioProxy] Fetching from:', blobUrl);

    // Fetch with authentication using the BLOB_READ_WRITE_TOKEN
    const response = await fetch(blobUrl, {
      headers: {
        'Authorization': `Bearer ${process.env.BLOB_READ_WRITE_TOKEN}`,
      },
    });

    if (!response.ok) {
      console.error('[AudioProxy] Fetch failed:', response.status, response.statusText);
      return NextResponse.json({ error: 'Failed to fetch audio' }, { status: response.status });
    }

    const arrayBuffer = await response.arrayBuffer();
    const contentType = response.headers.get('Content-Type') || 'audio/mpeg';

    console.log('[AudioProxy] Successfully fetched audio:', {
      size: arrayBuffer.byteLength,
      contentType
    });

    // Return the audio with proper headers
    return new NextResponse(arrayBuffer, {
      headers: {
        'Content-Type': contentType,
        'Content-Length': arrayBuffer.byteLength.toString(),
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Accept-Ranges': 'bytes',
      },
    });
  } catch (error: any) {
    console.error('[AudioProxy] Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
