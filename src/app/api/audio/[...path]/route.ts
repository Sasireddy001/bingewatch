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
    // This handles authentication properly in the server context
    const result = await get(blobPath);
    
    console.log('[AudioProxy] Blob fetched:', {
      statusCode: result.statusCode,
    });

    if (!result || result.statusCode !== 200) {
      console.error('[AudioProxy] Failed to fetch blob');
      return NextResponse.json({ error: 'Failed to fetch blob' }, { status: 404 });
    }

    // Convert the stream to ArrayBuffer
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
    
    console.log('[AudioProxy] Successfully converted to ArrayBuffer:', {
      size: arrayBuffer.byteLength,
    });

    // Return the audio with proper headers
    return new NextResponse(arrayBuffer, {
      headers: {
        'Content-Type': 'audio/mpeg',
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
