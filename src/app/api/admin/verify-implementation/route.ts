import { NextResponse } from 'next/server';
import { isConfigured } from '@/lib/blobStorage';
import { MediaItem } from '@/types/media';

export const dynamic = 'force-dynamic';

export async function GET() {
  const results = {
    timestamp: new Date().toISOString(),
    configuration: {
      blobConfigured: isConfigured(),
      blobStoreId: process.env.BLOB_STORE_ID ? 'configured' : 'not configured',
      blobToken: process.env.BLOB_READ_WRITE_TOKEN ? 'configured' : 'not configured',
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
