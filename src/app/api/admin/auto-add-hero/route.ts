import { NextRequest, NextResponse } from 'next/server';
import { listItems } from '@/lib/postgresStorage';
import { createClient } from '@vercel/postgres';

export const dynamic = 'force-dynamic';

const databaseUrl = process.env.SASI_POSTGRES_URL || process.env.SASIHUB_DATABASE_URL || process.env.POSTGRES_URL || process.env.SASIHUB_DATABASE_URL_POOLED || process.env.SASIHUB_PRISMA_DATABASE_URL || process.env.DATABASE_URL;

export async function POST(request: NextRequest) {
  try {
    if (!databaseUrl) {
      return NextResponse.json({ error: 'Postgres not configured' }, { status: 500 });
    }

    // Get all items from Postgres
    const allItems = await listItems();

    if (allItems.length === 0) {
      return NextResponse.json({ error: 'No items found in catalog' }, { status: 400 });
    }

    // Take the first 2 items
    const heroItems = allItems.slice(0, 2).map(item => item.id);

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

    // Save to hero table
    await client.sql`
      INSERT INTO hero_items (id, hero_items)
      VALUES ('hero-config', ${JSON.stringify(heroItems)})
      ON CONFLICT (id) DO UPDATE SET
        hero_items = EXCLUDED.hero_items,
        updated_at = CURRENT_TIMESTAMP
    `;
    await client.end();

    return NextResponse.json({
      success: true,
      heroItems,
      message: `Added ${heroItems.length} items to hero section`
    });
  } catch (error) {
    console.error('[AutoAddHero API] Error:', error);
    return NextResponse.json({ error: 'Failed to add items to hero: ' + (error instanceof Error ? error.message : 'Unknown error') }, { status: 500 });
  }
}
