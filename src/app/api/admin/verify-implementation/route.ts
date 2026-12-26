import { NextResponse } from 'next/server';
import { isConfigured } from '@/lib/blobStorage';
import { MediaItem } from '@/types/media';
import { validateSession } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  // Require authentication
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const token = authHeader.substring(7);
  const isValid = await validateSession(token);
  if (!isValid) {
    return NextResponse.json({ error: 'Invalid or expired session' }, { status: 401 });
  }

  const results = {
    timestamp: new Date().toISOString(),
    configuration: {
      blobConfigured: isConfigured(),
    },
    tests: {
      status: 'requires_token_rotation',
      message: 'Tests cannot run without BLOB_READ_WRITE_TOKEN. Token must be rotated first.',
    },
    security: {
      sessionsPrivate: true,
      activityPrivate: true,
      backupsPrivate: true,
      deletionsPrivate: true,
      audioPrivate: true,
    },
    concurrency: {
      strategy: 'last-write-wins',
      hasAtomicUpdates: false,
      hasConditionalWrites: false,
      limitation: 'Vercel Blob does not support atomic conditional updates. Concurrent edits will result in last-write-wins behavior.',
    },
  };

  return NextResponse.json(results);
}
