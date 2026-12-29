import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@vercel/postgres';

export const dynamic = 'force-dynamic';

const MAX_HERO_ITEMS = 8;

const databaseUrl = process.env.SASI_POSTGRES_URL || process.env.SASIHUB_DATABASE_URL || process.env.POSTGRES_URL || process.env.SASIHUB_DATABASE_URL_POOLED || process.env.SASIHUB_PRISMA_DATABASE_URL || process.env.DATABASE_URL;

// Get hero items
export async function GET() {
  try {
    if (!databaseUrl) {
      return NextResponse.json({ heroItems: [] });
    }

    const client = createClient({ connectionString: databaseUrl });
    await client.connect();

    // Initialize hero table
    await client.sql`
      CREATE TABLE IF NOT EXISTS hero_items (
        id TEXT PRIMARY KEY,
        hero_items JSONB NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    const result = await client.sql`SELECT hero_items FROM hero_items WHERE id = 'hero-config'`;
    await client.end();

    if (result.rows.length > 0) {
      return NextResponse.json({ heroItems: result.rows[0].hero_items });
    } else {
      return NextResponse.json({ heroItems: [] });
    }
  } catch (error) {
    console.error('[Hero API] Error fetching hero items:', error);
    return NextResponse.json({ heroItems: [] });
  }
}

// Update hero items
export async function POST(request: NextRequest) {
  try {
    const { heroItems } = await request.json();

    if (!Array.isArray(heroItems)) {
      return NextResponse.json({ error: 'heroItems must be an array' }, { status: 400 });
    }

    if (heroItems.length > MAX_HERO_ITEMS) {
      return NextResponse.json({ error: `Maximum ${MAX_HERO_ITEMS} hero items allowed` }, { status: 400 });
    }

    if (!databaseUrl) {
      return NextResponse.json({ error: 'Postgres not configured' }, { status: 500 });
    }

    const client = createClient({ connectionString: databaseUrl });
    await client.connect();

    // Initialize hero table
    await client.sql`
      CREATE TABLE IF NOT EXISTS hero_items (
        id TEXT PRIMARY KEY,
        hero_items JSONB NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Save hero items
    await client.sql`
      INSERT INTO hero_items (id, hero_items)
      VALUES ('hero-config', ${JSON.stringify(heroItems)})
      ON CONFLICT (id) DO UPDATE SET
        hero_items = EXCLUDED.hero_items,
        updated_at = CURRENT_TIMESTAMP
    `;
    await client.end();

    return NextResponse.json({ success: true, heroItems });
  } catch (error) {
    console.error('[Hero API] Error updating hero items:', error);
    return NextResponse.json({ error: 'Failed to update hero items' }, { status: 500 });
  }
}
