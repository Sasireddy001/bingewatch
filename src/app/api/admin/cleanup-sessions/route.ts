import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@vercel/postgres';

export const dynamic = 'force-dynamic';

const databaseUrl = process.env.SASI_POSTGRES_URL || process.env.SASIHUB_DATABASE_URL || process.env.POSTGRES_URL || process.env.SASIHUB_DATABASE_URL_POOLED || process.env.SASIHUB_PRISMA_DATABASE_URL || process.env.DATABASE_URL;

export async function POST(request: Request) {
  try {
    if (!databaseUrl) {
      return NextResponse.json({ error: 'Postgres not configured' }, { status: 500 });
    }

    const client = createClient({ connectionString: databaseUrl });
    await client.connect();

    // Initialize sessions table
    await client.sql`
      CREATE TABLE IF NOT EXISTS sessions (
        token TEXT PRIMARY KEY,
        email TEXT NOT NULL,
        created_at BIGINT NOT NULL,
        last_activity BIGINT NOT NULL,
        expires_at BIGINT NOT NULL
      )
    `;

    // Get count before cleanup
    const countResult = await client.sql`SELECT COUNT(*) as count FROM sessions`;
    const countBefore = countResult.rows[0].count;

    // Delete all sessions
    await client.sql`DELETE FROM sessions`;

    // Get count after cleanup
    const countAfterResult = await client.sql`SELECT COUNT(*) as count FROM sessions`;
    await client.end();

    return NextResponse.json({
      success: true,
      deletedCount: countBefore,
      remainingCount: countAfterResult.rows[0].count,
      message: `Deleted ${countBefore} sessions. All devices logged out.`
    });
  } catch (error) {
    console.error('[CleanupSessions] Error:', error);
    return NextResponse.json({
      error: 'Failed to cleanup sessions',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
