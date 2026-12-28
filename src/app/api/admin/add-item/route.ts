import { NextResponse } from 'next/server';
import { MediaItem } from '@/types/media';
import { validateSession } from '@/lib/session';
import { storeItem, isConfigured as postgresIsConfigured } from '@/lib/postgresStorage';
import { resolveCatalog } from '@/lib/catalogResolver';

export async function POST(request: Request) {
  console.log('[AddItem API] Request received');

  try {
    // Server-side authentication check using session validation
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.error('[AddItem] Missing or invalid authorization header');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const sessionValidation = await validateSession(token);

    if (!sessionValidation.valid) {
      console.error('[AddItem] Unauthorized access attempt - invalid or expired session');
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const item = await request.json();
    console.log('[AddItem API] Adding item:', item.title, 'type:', item.type, 'id:', item.id);

    // Check for duplicates
    const catalog = await resolveCatalog();
    const duplicate = catalog.find(
      existingItem => existingItem.title.toLowerCase() === item.title.toLowerCase() && existingItem.type === item.type
    );

    if (duplicate) {
      console.log('[AddItem API] Duplicate detected:', duplicate.title);
      return NextResponse.json({
        error: 'Duplicate item detected',
        details: `An item with the title "${item.title}" of type "${item.type}" already exists in your catalog.`
      }, { status: 409 });
    }

    // Check if Vercel Postgres is configured
    console.log('[AddItem API] Checking postgres configuration...');
    const isConfigured = postgresIsConfigured();
    console.log('[AddItem API] Postgres configured:', isConfigured);

    if (!isConfigured) {
      console.error('[AddItem API] Vercel Postgres not configured');
      return NextResponse.json({
        error: 'Vercel Postgres not configured',
        details: 'SASIHUB_PRISMA_DATABASE_URL environment variable must be set'
      }, { status: 500 });
    }

    // Store item in Vercel Postgres
    console.log('[AddItem API] Storing item in postgres...');
    await storeItem(item.id, item);
    console.log('[AddItem API] Item stored successfully');

    return NextResponse.json({ success: true, item });

  } catch (error) {
    console.error('[AddItem API] Unexpected error:', error);
    return NextResponse.json({
      error: 'Unexpected error during item addition',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
