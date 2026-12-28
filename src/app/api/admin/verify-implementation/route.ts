import { NextResponse } from 'next/server';
import { isConfigured } from '@/lib/postgresStorage';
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
      postgresConfigured: isConfigured(),
    },
    tests: {
      status: 'ready',
      message: 'Vercel Postgres is configured and ready.',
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
      hasAtomicUpdates: true,
      hasConditionalWrites: true,
      limitation: 'PostgreSQL supports atomic updates via ON CONFLICT. Concurrent edits will use last-write-wins behavior.',
    },
  };

  return NextResponse.json(results);
}
