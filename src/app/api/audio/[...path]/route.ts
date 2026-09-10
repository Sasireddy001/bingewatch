import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  try {
    const path = params.path.join('/');
    console.log('[AudioProxy] Requesting audio:', path);

    // Since we're using private storage, we need to fetch using the downloadUrl
    // But we don't have the downloadUrl in the request, so we need to construct it
    // For now, let's try to fetch directly from Vercel Blob using the path

    // The path is the storageKey (e.g., "audio/music-1-1234567890.mp3")
    // We need to construct the proper URL for Vercel Blob Storage
    const blobUrl = `https://${process.env.BLOB_STORE_ID}.public.blob.vercel-storage.com/${path}`;

    console.log('[AudioProxy] Fetching from:', blobUrl);

    // Fetch the blob content
    const response = await fetch(blobUrl);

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
