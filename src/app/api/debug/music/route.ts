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

  // This endpoint will help debug the music system
  // Since we can't access localStorage from server, we'll provide information about the system

  const debugInfo = {
    timestamp: new Date().toISOString(),
    system: {
      blobConfigured: !!process.env.BLOB_READ_WRITE_TOKEN,
      blobStoreId: process.env.BLOB_STORE_ID ? 'configured' : 'not configured',
      storageType: 'vercel-blob',
    },
    issues: [
      'Cannot access localStorage from server-side API',
      'Need to check client-side for actual music data',
      'audioAssetId field naming confusion (contains URL, not ID)',
    ],
    recommendations: [
      'Check browser localStorage for media-storage',
      'Test audio URLs directly in browser',
      'Verify Vercel Blob storage is configured',
      'Check if audio files are actually uploaded',
    ]
  };

  return NextResponse.json(debugInfo);
}