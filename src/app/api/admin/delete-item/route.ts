import { NextResponse } from 'next/server';
import { validateSession } from '@/lib/session';
import { deleteItem as deletePostgresItem, isConfigured as postgresIsConfigured } from '@/lib/postgresStorage';

export async function POST(request: Request) {
  try {
    // Server-side authentication check using session validation
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.error('[DeleteItem] Missing or invalid authorization header');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const sessionValidation = await validateSession(token);
    
    if (!sessionValidation.valid) {
      console.error('[DeleteItem] Unauthorized access attempt - invalid or expired session');
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id } = await request.json();

    if (!id) {
      return NextResponse.json({ error: 'Item ID required' }, { status: 400 });
    }

    // Check if Vercel Postgres is configured
    if (!postgresIsConfigured()) {
      return NextResponse.json({
        error: 'Vercel Postgres not configured',
        details: 'SASIHUB_PRISMA_DATABASE_URL environment variable must be set'
      }, { status: 500 });
    }

    // Delete item from Vercel Postgres
    await deletePostgresItem(id);

    return NextResponse.json({ success: true, id });

  } catch (error) {
    console.error('[DeleteItem] Unexpected error:', error);
    return NextResponse.json({ 
      error: 'Unexpected error during item deletion',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
