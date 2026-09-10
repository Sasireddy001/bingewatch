import { NextRequest, NextResponse } from 'next/server';
import { find } from '@vercel/blob';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  try {
    const path = params.path.join('/');
    console.log('[AudioProxy] Requesting audio:', path);

    // Find the blob
    const blob = await find(path);

    if (!blob) {
      return NextResponse.json({ error: 'Audio not found' }, { status: 404 });
    }

    console.log('[AudioProxy] Found blob:', blob);

    // Fetch the blob content
    const response = await fetch(blob.downloadUrl);
    const arrayBuffer = await response.arrayBuffer();

    // Return the audio with proper headers
    return new NextResponse(arrayBuffer, {
      headers: {
        'Content-Type': blob.contentType,
        'Content-Length': blob.size.toString(),
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (error: any) {
    console.error('[AudioProxy] Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
