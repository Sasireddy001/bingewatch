import { NextResponse } from 'next/server';
import { list } from '@vercel/blob';
import { validateSession } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  // Require authentication for debug endpoints
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const token = authHeader.substring(7);
  const isValid = await validateSession(token);
  if (!isValid) {
    return NextResponse.json({ error: 'Invalid or expired session' }, { status: 401 });
  }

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
      })),
    });
  } catch (error: any) {
    console.error('[BlobList] Error:', error);
    return NextResponse.json({
      success: false,
      error: error.message,
    }, { status: 500 });
  }
}
