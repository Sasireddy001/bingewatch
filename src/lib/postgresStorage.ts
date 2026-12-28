/**
 * Vercel Postgres Storage Adapter
 *
 * This module provides a storage abstraction layer using Vercel Postgres
 * with the exact same interface as blobStorage.ts.
 *
 * Data is stored as JSONB in PostgreSQL tables for simplicity.
 * Only for server-side API routes - never import in client components.
 */

import { sql } from '@vercel/postgres';

// Set POSTGRES_URL to pooled connection string if not set
// This is required by @vercel/postgres library
if (!process.env.POSTGRES_URL && process.env.SASIHUB_DATABASE_URL_POOLED) {
  process.env.POSTGRES_URL = process.env.SASIHUB_DATABASE_URL_POOLED;
}

const databaseUrl = process.env.POSTGRES_URL || process.env.SASIHUB_DATABASE_URL_POOLED || process.env.SASIHUB_PRISMA_DATABASE_URL || process.env.SASIHUB_DATABASE_URL || process.env.DATABASE_URL;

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

  try {
    await sql`
      CREATE TABLE IF NOT EXISTS media_items (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS overrides (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS deletions (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS collections (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS activities (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS backups (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    console.log('[PostgresStorage] Tables initialized successfully');
  } catch (error) {
    console.error('[PostgresStorage] Error initializing tables:', error);
    throw error;
  }
}

/**
 * Check if Postgres is configured
 */
export function isConfigured(): boolean {
  return !!databaseUrl;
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

    await sql`
      INSERT INTO media_items (id, data)
      VALUES (${id}, ${JSON.stringify(dataWithVersion)})
      ON CONFLICT (id) DO UPDATE SET
        data = EXCLUDED.data,
        updated_at = CURRENT_TIMESTAMP
    `;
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
    const result = await sql`SELECT data FROM media_items WHERE id = ${id}`;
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
    const result = await sql`SELECT data FROM media_items`;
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
    await sql`DELETE FROM media_items WHERE id = ${id}`;
    console.log('[PostgresStorage] Successfully deleted item:', id);
  } catch (error) {
    console.error('[PostgresStorage] Error deleting item:', error);
    throw new Error(`Failed to delete item: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Store an override
 */
export async function storeOverride(id: string, override: any): Promise<void> {
  if (!databaseUrl) {
    throw new Error('Vercel Postgres not configured');
  }

  try {
    await initializeTables();

    const dataWithVersion = {
      id,
      overrides: override,
      updatedAt: new Date().toISOString(),
      _version: Date.now(),
    };

    await sql`
      INSERT INTO overrides (id, data)
      VALUES (${id}, ${JSON.stringify(dataWithVersion)})
      ON CONFLICT (id) DO UPDATE SET
        data = EXCLUDED.data,
        updated_at = CURRENT_TIMESTAMP
    `;
    console.log('[PostgresStorage] Successfully stored override:', id);
  } catch (error) {
    console.error('[PostgresStorage] Error storing override:', error);
    throw new Error(`Failed to store override: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Retrieve an override
 */
export async function getOverride(id: string): Promise<any | null> {
  if (!databaseUrl) {
    console.warn('[PostgresStorage] Vercel Postgres not configured');
    return null;
  }

  try {
    const result = await sql`SELECT data FROM overrides WHERE id = ${id}`;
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
 * List all overrides
 */
export async function listOverrides(): Promise<any[]> {
  if (!databaseUrl) {
    console.warn('[PostgresStorage] Vercel Postgres not configured');
    return [];
  }

  try {
    const result = await sql`SELECT data FROM overrides`;
    return result.rows.map(row => row.data);
  } catch (error) {
    console.error('[PostgresStorage] Error listing overrides:', error);
    return [];
  }
}

/**
 * Delete an override
 */
export async function deleteOverride(id: string): Promise<void> {
  if (!databaseUrl) {
    throw new Error('Vercel Postgres not configured');
  }

  try {
    await sql`DELETE FROM overrides WHERE id = ${id}`;
    console.log('[PostgresStorage] Successfully deleted override:', id);
  } catch (error) {
    console.error('[PostgresStorage] Error deleting override:', error);
    throw new Error(`Failed to delete override: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Store a deletion record (soft delete)
 */
export async function storeDeletion(id: string, originalData: any, deletedBy?: string, reason?: string): Promise<void> {
  if (!databaseUrl) {
    throw new Error('Vercel Postgres not configured');
  }

  try {
    await initializeTables();

    const content = {
      id,
      originalData,
      deletedAt: new Date().toISOString(),
      deletedBy,
      deletionReason: reason,
    };

    await sql`
      INSERT INTO deletions (id, data)
      VALUES (${id}, ${JSON.stringify(content)})
      ON CONFLICT (id) DO UPDATE SET
        data = EXCLUDED.data,
        updated_at = CURRENT_TIMESTAMP
    `;
    console.log('[PostgresStorage] Successfully stored deletion:', id);
  } catch (error) {
    console.error('[PostgresStorage] Error storing deletion:', error);
    throw new Error(`Failed to store deletion: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Retrieve a deletion record
 */
export async function getDeletion(id: string): Promise<any | null> {
  if (!databaseUrl) {
    console.warn('[PostgresStorage] Vercel Postgres not configured');
    return null;
  }

  try {
    const result = await sql`SELECT data FROM deletions WHERE id = ${id}`;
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
 * List all deletion records
 */
export async function listDeletions(): Promise<any[]> {
  if (!databaseUrl) {
    console.warn('[PostgresStorage] Vercel Postgres not configured');
    return [];
  }

  try {
    const result = await sql`SELECT data FROM deletions`;
    return result.rows.map(row => row.data);
  } catch (error) {
    console.error('[PostgresStorage] Error listing deletions:', error);
    return [];
  }
}

/**
 * Restore a deleted item
 */
export async function restoreItem(id: string): Promise<void> {
  if (!databaseUrl) {
    throw new Error('Vercel Postgres not configured');
  }

  try {
    await sql`DELETE FROM deletions WHERE id = ${id}`;
    console.log('[PostgresStorage] Successfully restored item:', id);
  } catch (error) {
    console.error('[PostgresStorage] Error restoring item:', error);
    throw new Error(`Failed to restore item: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Store a collection
 */
export async function storeCollection(id: string, data: any): Promise<void> {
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

    await sql`
      INSERT INTO collections (id, data)
      VALUES (${id}, ${JSON.stringify(dataWithVersion)})
      ON CONFLICT (id) DO UPDATE SET
        data = EXCLUDED.data,
        updated_at = CURRENT_TIMESTAMP
    `;
    console.log('[PostgresStorage] Successfully stored collection:', id);
  } catch (error) {
    console.error('[PostgresStorage] Error storing collection:', error);
    throw new Error(`Failed to store collection: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Retrieve a collection
 */
export async function getCollection(id: string): Promise<any | null> {
  if (!databaseUrl) {
    console.warn('[PostgresStorage] Vercel Postgres not configured');
    return null;
  }

  try {
    const result = await sql`SELECT data FROM collections WHERE id = ${id}`;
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
 * List all collections
 */
export async function listCollections(): Promise<any[]> {
  if (!databaseUrl) {
    console.warn('[PostgresStorage] Vercel Postgres not configured');
    return [];
  }

  try {
    const result = await sql`SELECT data FROM collections`;
    return result.rows.map(row => row.data);
  } catch (error) {
    console.error('[PostgresStorage] Error listing collections:', error);
    return [];
  }
}

/**
 * Delete a collection
 */
export async function deleteCollection(id: string): Promise<void> {
  if (!databaseUrl) {
    throw new Error('Vercel Postgres not configured');
  }

  try {
    await sql`DELETE FROM collections WHERE id = ${id}`;
    console.log('[PostgresStorage] Successfully deleted collection:', id);
  } catch (error) {
    console.error('[PostgresStorage] Error deleting collection:', error);
    throw new Error(`Failed to delete collection: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Store an activity log entry
 */
export async function storeActivity(id: string, data: any): Promise<void> {
  if (!databaseUrl) {
    console.warn('[PostgresStorage] Vercel Postgres not configured');
    return;
  }

  try {
    await initializeTables();

    await sql`
      INSERT INTO activities (id, data)
      VALUES (${id}, ${JSON.stringify(data)})
      ON CONFLICT (id) DO UPDATE SET
        data = EXCLUDED.data,
        updated_at = CURRENT_TIMESTAMP
    `;
  } catch (error) {
    console.error('[PostgresStorage] Error storing activity:', error);
    // Don't throw - activity logging failure shouldn't block operations
  }
}

/**
 * List recent activities
 */
export async function listActivities(limit: number = 50): Promise<any[]> {
  if (!databaseUrl) {
    console.warn('[PostgresStorage] Vercel Postgres not configured');
    return [];
  }

  try {
    const result = await sql`
      SELECT data FROM activities
      ORDER BY created_at DESC
      LIMIT ${limit}
    `;
    return result.rows.map(row => row.data);
  } catch (error) {
    console.error('[PostgresStorage] Error listing activities:', error);
    return [];
  }
}

/**
 * Create a backup of the entire catalog
 */
export async function createBackup(): Promise<string> {
  if (!databaseUrl) {
    throw new Error('Vercel Postgres not configured');
  }

  try {
    await initializeTables();

    const timestamp = Date.now();
    const id = `backup-${timestamp}`;

    const backup = {
      timestamp,
      items: await listItems(),
      overrides: await listOverrides(),
      deletions: await listDeletions(),
      collections: await listCollections(),
    };

    await sql`
      INSERT INTO backups (id, data)
      VALUES (${id}, ${JSON.stringify(backup)})
      ON CONFLICT (id) DO UPDATE SET
        data = EXCLUDED.data,
        updated_at = CURRENT_TIMESTAMP
    `;

    console.log('[PostgresStorage] Successfully created backup:', id);
    return id;
  } catch (error) {
    console.error('[PostgresStorage] Error creating backup:', error);
    throw new Error(`Failed to create backup: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * List all backups
 */
export async function listBackups(): Promise<any[]> {
  if (!databaseUrl) {
    console.warn('[PostgresStorage] Vercel Postgres not configured');
    return [];
  }

  try {
    const result = await sql`SELECT data FROM backups ORDER BY created_at DESC`;
    return result.rows.map(row => row.data);
  } catch (error) {
    console.error('[PostgresStorage] Error listing backups:', error);
    return [];
  }
}
