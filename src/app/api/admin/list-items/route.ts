import { NextResponse } from 'next/server';
import { listItems, isConfigured } from '@/lib/postgresStorage';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    if (!isConfigured()) {
      return NextResponse.json({
        error: 'Vercel Postgres not configured',
        details: 'SASIHUB_PRISMA_DATABASE_URL environment variable must be set'
      }, { status: 500 });
    }

    const items = await listItems();
    return NextResponse.json({ items });
  } catch (error) {
    console.error('[ListItems API] Error:', error);
    return NextResponse.json({
      error: 'Failed to list items',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
