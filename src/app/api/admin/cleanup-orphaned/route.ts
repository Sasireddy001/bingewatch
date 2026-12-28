import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    // This route is deprecated - cleanup is no longer needed with Postgres
    return NextResponse.json({
      error: 'This route is deprecated. Cleanup is no longer needed with Postgres storage.',
      suggestion: 'Postgres automatically handles data integrity. Use the admin panel to manage items.'
    }, { status: 410 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to process request' }, { status: 500 });
  }
}
