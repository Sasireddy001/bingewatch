import { NextRequest, NextResponse } from 'next/server';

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

    // Construct the private blob URL
    const blobUrl = `https://${process.env.BLOB_STORE_ID}.private.blob.vercel-storage.com/${blobPath}`;

    console.log('[AudioProxy] Fetching from:', blobUrl);

    // Fetch with authentication using the BLOB_READ_WRITE_TOKEN
    const response = await fetch(blobUrl, {
      headers: {
        'Authorization': `Bearer ${process.env.BLOB_READ_WRITE_TOKEN}`,
      },
    });

    console.log('[AudioProxy] Response status:', response.status);
    console.log('[AudioProxy] Response headers:', Object.fromEntries(response.headers.entries()));

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[AudioProxy] Fetch failed:', response.status, response.statusText, errorText);
      return NextResponse.json({ 
        error: 'Failed to fetch audio', 
        status: response.status, 
        details: errorText,
        blobUrl,
        blobPath,
      }, { status: response.status });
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
    return NextResponse.json({ 
      error: error.message, 
      stack: error.stack,
      details: error.toString(),
    }, { status: 500 });
  }
}
