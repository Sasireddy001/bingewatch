/**
 * Vercel Postgres Storage Adapter
 *
 * This module provides a storage abstraction layer using Vercel Postgres
 * with the exact same interface as blobStorage.ts.
 *
 * Data is stored as JSONB in PostgreSQL tables for simplicity.
 * Only for server-side API routes - never import in client components.
 */

import { createClient } from '@vercel/postgres';

const databaseUrl = process.env.SASI_POSTGRES_URL || process.env.SASIHUB_DATABASE_URL || process.env.POSTGRES_URL || process.env.SASIHUB_DATABASE_URL_POOLED || process.env.SASIHUB_PRISMA_DATABASE_URL || process.env.DATABASE_URL;

export function isConfigured(): boolean {
  return !!databaseUrl;
}

if (!databaseUrl) {
  console.warn('[PostgresStorage] Vercel Postgres not configured. Storage operations will fail.');
}

/**
 * Initialize database tables
 */
async function initializeTables(): Promise<void> {
  if (!databaseUrl) {
    throw new Error('Vercel Postgres not configured');
  }

  const client = createClient({ connectionString: databaseUrl });
  try {
    await client.connect();
    await client.sql`
      CREATE TABLE IF NOT EXISTS media_items (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    await client.sql`
      CREATE TABLE IF NOT EXISTS overrides (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    await client.sql`
      CREATE TABLE IF NOT EXISTS deletions (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    await client.sql`
      CREATE TABLE IF NOT EXISTS collections (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    await client.sql`
      CREATE TABLE IF NOT EXISTS activities (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    await client.sql`
      CREATE TABLE IF NOT EXISTS backups (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await client.end();
    console.log('[PostgresStorage] Tables initialized successfully');
  } catch (error) {
    console.error('[PostgresStorage] Error initializing tables:', error);
    await client.end();
    throw error;
  }
}

/**
 * Store an item
 */
export async function storeItem(id: string, data: any): Promise<void> {
  if (!databaseUrl) {
    throw new Error('Vercel Postgres not configured');
  }

  try {
    await initializeTables();

    const dataWithVersion = {
      ...data,
      _version: Date.now(),
      _updatedAt: new Date().toISOString(),
    };

    const client = createClient({ connectionString: databaseUrl });
    await client.connect();
    await client.sql`
      INSERT INTO media_items (id, data)
      VALUES (${id}, ${JSON.stringify(dataWithVersion)})
      ON CONFLICT (id) DO UPDATE SET
        data = EXCLUDED.data,
        updated_at = CURRENT_TIMESTAMP
    `;
    await client.end();
    console.log('[PostgresStorage] Successfully stored item:', id);
  } catch (error) {
    console.error('[PostgresStorage] Error storing item:', error);
    throw new Error(`Failed to store item: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Retrieve an item
 */
export async function getItem(id: string): Promise<any | null> {
  if (!databaseUrl) {
    console.warn('[PostgresStorage] Vercel Postgres not configured');
    return null;
  }

  try {
    const client = createClient({ connectionString: databaseUrl });
    await client.connect();
    const result = await client.sql`SELECT data FROM media_items WHERE id = ${id}`;
    await client.end();
    if (result.rows.length === 0) {
      return null;
    }
    return result.rows[0].data;
  } catch (error) {
    console.error('[PostgresStorage] Error retrieving item:', error);
    return null;
  }
}

/**
 * List all items
 */
export async function listItems(): Promise<any[]> {
  if (!databaseUrl) {
    console.warn('[PostgresStorage] Vercel Postgres not configured');
    return [];
  }

  try {
    const client = createClient({ connectionString: databaseUrl });
    await client.connect();
    const result = await client.sql`SELECT data FROM media_items`;
    await client.end();
    return result.rows.map(row => row.data);
  } catch (error) {
    console.error('[PostgresStorage] Error listing items:', error);
    return [];
  }
}

/**
 * Delete an item
 */
export async function deleteItem(id: string): Promise<void> {
  if (!databaseUrl) {
    throw new Error('Vercel Postgres not configured');
  }

  try {
    const client = createClient({ connectionString: databaseUrl });
    await client.connect();
    await client.sql`DELETE FROM media_items WHERE id = ${id}`;
    await client.end();
    console.log('[PostgresStorage] Successfully deleted item:', id);
  } catch (error) {
    console.error('[PostgresStorage] Error deleting item:', error);
    throw new Error(`Failed to delete item: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Store override
 */
export async function storeOverride(id: string, data: any): Promise<void> {
  if (!databaseUrl) {
    throw new Error('Vercel Postgres not configured');
  }

  try {
    await initializeTables();
    const client = createClient({ connectionString: databaseUrl });
    await client.connect();
    await client.sql`
      INSERT INTO overrides (id, data)
      VALUES (${id}, ${JSON.stringify(data)})
      ON CONFLICT (id) DO UPDATE SET
        data = EXCLUDED.data,
        updated_at = CURRENT_TIMESTAMP
    `;
    await client.end();
  } catch (error) {
    console.error('[PostgresStorage] Error storing override:', error);
    throw new Error(`Failed to store override: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Retrieve override
 */
export async function getOverride(id: string): Promise<any | null> {
  if (!databaseUrl) {
    return null;
  }

  try {
    const client = createClient({ connectionString: databaseUrl });
    await client.connect();
    const result = await client.sql`SELECT data FROM overrides WHERE id = ${id}`;
    await client.end();
    if (result.rows.length === 0) {
      return null;
    }
    return result.rows[0].data;
  } catch (error) {
    console.error('[PostgresStorage] Error retrieving override:', error);
    return null;
  }
}

/**
 * List overrides
 */
export async function listOverrides(): Promise<any[]> {
  if (!databaseUrl) {
    return [];
  }

  try {
    const client = createClient({ connectionString: databaseUrl });
    await client.connect();
    const result = await client.sql`SELECT data FROM overrides`;
    await client.end();
    return result.rows.map(row => row.data);
  } catch (error) {
    console.error('[PostgresStorage] Error listing overrides:', error);
    return [];
  }
}

/**
 * Delete override
 */
export async function deleteOverride(id: string): Promise<void> {
  if (!databaseUrl) {
    throw new Error('Vercel Postgres not configured');
  }

  try {
    const client = createClient({ connectionString: databaseUrl });
    await client.connect();
    await client.sql`DELETE FROM overrides WHERE id = ${id}`;
    await client.end();
  } catch (error) {
    console.error('[PostgresStorage] Error deleting override:', error);
    throw new Error(`Failed to delete override: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Store deletion record
 */
export async function storeDeletion(id: string, data: any): Promise<void> {
  if (!databaseUrl) {
    throw new Error('Vercel Postgres not configured');
  }

  try {
    await initializeTables();
    const client = createClient({ connectionString: databaseUrl });
    await client.connect();
    await client.sql`
      INSERT INTO deletions (id, data)
      VALUES (${id}, ${JSON.stringify(data)})
      ON CONFLICT (id) DO UPDATE SET
        data = EXCLUDED.data,
        updated_at = CURRENT_TIMESTAMP
    `;
    await client.end();
  } catch (error) {
    console.error('[PostgresStorage] Error storing deletion:', error);
    throw new Error(`Failed to store deletion: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Retrieve deletion record
 */
export async function getDeletion(id: string): Promise<any | null> {
  if (!databaseUrl) {
    return null;
  }

  try {
    const client = createClient({ connectionString: databaseUrl });
    await client.connect();
    const result = await client.sql`SELECT data FROM deletions WHERE id = ${id}`;
    await client.end();
    if (result.rows.length === 0) {
      return null;
    }
    return result.rows[0].data;
  } catch (error) {
    console.error('[PostgresStorage] Error retrieving deletion:', error);
    return null;
  }
}

/**
 * List deletions
 */
export async function listDeletions(): Promise<any[]> {
  if (!databaseUrl) {
    return [];
  }

  try {
    const client = createClient({ connectionString: databaseUrl });
    await client.connect();
    const result = await client.sql`SELECT data FROM deletions`;
    await client.end();
    return result.rows.map(row => row.data);
  } catch (error) {
    console.error('[PostgresStorage] Error listing deletions:', error);
    return [];
  }
}

/**
 * Delete deletion record
 */
export async function deleteDeletion(id: string): Promise<void> {
  if (!databaseUrl) {
    throw new Error('Vercel Postgres not configured');
  }

  try {
    const client = createClient({ connectionString: databaseUrl });
    await client.connect();
    await client.sql`DELETE FROM deletions WHERE id = ${id}`;
    await client.end();
  } catch (error) {
    console.error('[PostgresStorage] Error deleting deletion:', error);
    throw new Error(`Failed to delete deletion: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Store collection
 */
export async function storeCollection(id: string, data: any): Promise<void> {
  if (!databaseUrl) {
    throw new Error('Vercel Postgres not configured');
  }

  try {
    await initializeTables();
    const client = createClient({ connectionString: databaseUrl });
    await client.connect();
    await client.sql`
      INSERT INTO collections (id, data)
      VALUES (${id}, ${JSON.stringify(data)})
      ON CONFLICT (id) DO UPDATE SET
        data = EXCLUDED.data,
        updated_at = CURRENT_TIMESTAMP
    `;
    await client.end();
  } catch (error) {
    console.error('[PostgresStorage] Error storing collection:', error);
    throw new Error(`Failed to store collection: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Retrieve collection
 */
export async function getCollection(id: string): Promise<any | null> {
  if (!databaseUrl) {
    return null;
  }

  try {
    const client = createClient({ connectionString: databaseUrl });
    await client.connect();
    const result = await client.sql`SELECT data FROM collections WHERE id = ${id}`;
    await client.end();
    if (result.rows.length === 0) {
      return null;
    }
    return result.rows[0].data;
  } catch (error) {
    console.error('[PostgresStorage] Error retrieving collection:', error);
    return null;
  }
}

/**
 * List collections
 */
export async function listCollections(): Promise<any[]> {
  if (!databaseUrl) {
    return [];
  }

  try {
    const client = createClient({ connectionString: databaseUrl });
    await client.connect();
    const result = await client.sql`SELECT data FROM collections`;
    await client.end();
    return result.rows.map(row => row.data);
  } catch (error) {
    console.error('[PostgresStorage] Error listing collections:', error);
    return [];
  }
}

/**
 * Delete collection
 */
export async function deleteCollection(id: string): Promise<void> {
  if (!databaseUrl) {
    throw new Error('Vercel Postgres not configured');
  }

  try {
    const client = createClient({ connectionString: databaseUrl });
    await client.connect();
    await client.sql`DELETE FROM collections WHERE id = ${id}`;
    await client.end();
  } catch (error) {
    console.error('[PostgresStorage] Error deleting collection:', error);
    throw new Error(`Failed to delete collection: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Store activity
 */
export async function storeActivity(id: string, data: any): Promise<void> {
  if (!databaseUrl) {
    throw new Error('Vercel Postgres not configured');
  }

  try {
    await initializeTables();
    const client = createClient({ connectionString: databaseUrl });
    await client.connect();
    await client.sql`
      INSERT INTO activities (id, data)
      VALUES (${id}, ${JSON.stringify(data)})
      ON CONFLICT (id) DO UPDATE SET
        data = EXCLUDED.data,
        updated_at = CURRENT_TIMESTAMP
    `;
    await client.end();
  } catch (error) {
    console.error('[PostgresStorage] Error storing activity:', error);
    throw new Error(`Failed to store activity: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * List activities
 */
export async function listActivities(limit: number = 50): Promise<any[]> {
  if (!databaseUrl) {
    return [];
  }

  try {
    const client = createClient({ connectionString: databaseUrl });
    await client.connect();
    const result = await client.sql`SELECT data FROM activities ORDER BY created_at DESC LIMIT ${limit}`;
    await client.end();
    return result.rows.map(row => row.data);
  } catch (error) {
    console.error('[PostgresStorage] Error listing activities:', error);
    return [];
  }
}

/**
 * Store backup
 */
export async function storeBackup(id: string, data: any): Promise<void> {
  if (!databaseUrl) {
    throw new Error('Vercel Postgres not configured');
  }

  try {
    await initializeTables();
    const client = createClient({ connectionString: databaseUrl });
    await client.connect();
    await client.sql`
      INSERT INTO backups (id, data)
      VALUES (${id}, ${JSON.stringify(data)})
      ON CONFLICT (id) DO UPDATE SET
        data = EXCLUDED.data,
        updated_at = CURRENT_TIMESTAMP
    `;
    await client.end();
  } catch (error) {
    console.error('[PostgresStorage] Error storing backup:', error);
    throw new Error(`Failed to store backup: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Retrieve backup
 */
export async function getBackup(id: string): Promise<any | null> {
  if (!databaseUrl) {
    return null;
  }

  try {
    const client = createClient({ connectionString: databaseUrl });
    await client.connect();
    const result = await client.sql`SELECT data FROM backups WHERE id = ${id}`;
    await client.end();
    if (result.rows.length === 0) {
      return null;
    }
    return result.rows[0].data;
  } catch (error) {
    console.error('[PostgresStorage] Error retrieving backup:', error);
    return null;
  }
}

/**
 * List backups
 */
export async function listBackups(): Promise<any[]> {
  if (!databaseUrl) {
    return [];
  }

  try {
    const client = createClient({ connectionString: databaseUrl });
    await client.connect();
    const result = await client.sql`SELECT data FROM backups`;
    await client.end();
    return result.rows.map(row => row.data);
  } catch (error) {
    console.error('[PostgresStorage] Error listing backups:', error);
    return [];
  }
}

/**
 * Delete backup
 */
export async function deleteBackup(id: string): Promise<void> {
  if (!databaseUrl) {
    throw new Error('Vercel Postgres not configured');
  }

  try {
    const client = createClient({ connectionString: databaseUrl });
    await client.connect();
    await client.sql`DELETE FROM backups WHERE id = ${id}`;
    await client.end();
  } catch (error) {
    console.error('[PostgresStorage] Error deleting backup:', error);
    throw new Error(`Failed to delete backup: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
