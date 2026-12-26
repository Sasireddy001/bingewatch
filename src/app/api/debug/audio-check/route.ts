import { NextResponse } from 'next/server';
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

  const checks = {
    environment: {
      BLOB_STORE_ID: process.env.BLOB_STORE_ID ? 'SET' : 'MISSING',
      BLOB_READ_WRITE_TOKEN: process.env.BLOB_READ_WRITE_TOKEN ? 'SET' : 'MISSING',
      BLOB_WEBHOOK_PUBLIC_KEY: process.env.BLOB_WEBHOOK_PUBLIC_KEY ? 'SET' : 'MISSING',
    },
    blobStore: {
      id: process.env.BLOB_STORE_ID,
      hasToken: !!process.env.BLOB_READ_WRITE_TOKEN,
      tokenLength: process.env.BLOB_READ_WRITE_TOKEN?.length || 0,
    },
    proxy: {
      url: `/api/audio/music-3-1789029265503.mp3`,
      fullUrl: `${process.env.BLOB_STORE_ID ? `https://${process.env.BLOB_STORE_ID}.private.blob.vercel-storage.com/audio/music-3-1789029265503.mp3` : 'BLOB_STORE_ID missing'}`,
    },
  };

  return NextResponse.json(checks);
}
