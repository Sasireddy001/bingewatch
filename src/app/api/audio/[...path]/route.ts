import { NextRequest, NextResponse } from 'next/server';
import { get } from '@vercel/blob';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const startTime = Date.now();
  
  try {
    const { path } = await params;
    const pathString = path.join('/');
    
    console.log('[AudioProxy] Request received:', {
      url: request.url,
      path: pathString,
      method: request.method,
      headers: {
        range: request.headers.get('range'),
        'user-agent': request.headers.get('user-agent'),
        'accept': request.headers.get('accept'),
      },
    });
    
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

    const getStartTime = Date.now();

    // Use Vercel Blob's get function to fetch the blob
    // This handles authentication properly in the server context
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
      streamType: result.stream.constructor.name,
    });
    
    // Convert stream to ArrayBuffer for better audio element compatibility
    // The stream from Vercel Blob's get() function may not be compatible with HTML5 audio
    const chunks: Uint8Array[] = [];
    const reader = result.stream.getReader();
    let totalLength = 0;
    
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      totalLength += value.length;
    }
    
    const arrayBuffer = new Uint8Array(totalLength);
    let offset = 0;
    for (const chunk of chunks) {
      arrayBuffer.set(chunk, offset);
      offset += chunk.length;
    }
    
    console.log('[AudioProxy] Stream converted to ArrayBuffer:', {
      size: arrayBuffer.byteLength,
      duration: (Date.now() - startTime) + 'ms',
    });
    
    return new NextResponse(arrayBuffer, {
      headers: {
        'Content-Type': result.blob.contentType || 'audio/mpeg',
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
