import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const databaseUrl = process.env.SASIHUB_PRISMA_DATABASE_URL || process.env.SASIHUB_DATABASE_URL || process.env.DATABASE_URL;
    if (!databaseUrl) {
      return NextResponse.json({ error: 'Postgres not configured' }, { status: 500 });
    }

    // Initialize sessions table
    await sql`
      CREATE TABLE IF NOT EXISTS sessions (
        token TEXT PRIMARY KEY,
        email TEXT NOT NULL,
        created_at BIGINT NOT NULL,
        last_activity BIGINT NOT NULL,
        expires_at BIGINT NOT NULL
      )
    `;

    // Get count before cleanup
    const countResult = await sql`SELECT COUNT(*) as count FROM sessions`;
    const countBefore = countResult.rows[0].count;

    // Delete all sessions
    await sql`DELETE FROM sessions`;

    // Get count after cleanup
    const countAfterResult = await sql`SELECT COUNT(*) as count FROM sessions`;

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

export async function GET(request: Request) {
  try {
    const databaseUrl = process.env.SASIHUB_PRISMA_DATABASE_URL || process.env.SASIHUB_DATABASE_URL || process.env.DATABASE_URL;
    if (!databaseUrl) {
      return NextResponse.json({ error: 'Postgres not configured' }, { status: 500 });
    }

    // Initialize sessions table
    await sql`
      CREATE TABLE IF NOT EXISTS sessions (
        token TEXT PRIMARY KEY,
        email TEXT NOT NULL,
        created_at BIGINT NOT NULL,
        last_activity BIGINT NOT NULL,
        expires_at BIGINT NOT NULL
      )
    `;

    // Get all sessions
    const result = await sql`
      SELECT token, email, created_at, last_activity, expires_at
      FROM sessions
      ORDER BY created_at DESC
    `;

    const sessions = result.rows.map(row => ({
      token: row.token.substring(0, 10) + '...', // Mask token for security
      email: row.email,
      createdAt: new Date(Number(row.created_at)).toISOString(),
      lastActivity: new Date(Number(row.last_activity)).toISOString(),
      expiresAt: new Date(Number(row.expires_at)).toISOString(),
      isActive: Date.now() < Number(row.expires_at) && (Date.now() - Number(row.last_activity)) < (30 * 60 * 1000)
    }));

    return NextResponse.json({
      success: true,
      count: sessions.length,
      sessions
    });
  } catch (error) {
    console.error('[ListSessions] Error:', error);
    return NextResponse.json({
      error: 'Failed to list sessions',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
