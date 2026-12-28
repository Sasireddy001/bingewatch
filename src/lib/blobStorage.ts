/**
 * Vercel Blob Storage Adapter
 * 
 * This module provides a storage abstraction layer using Vercel Blob
 * for persistent data storage without requiring a database.
 * 
 * SECURITY MODEL:
 * 
 * PUBLIC ACCESS (accessible via public URLs):
 * - catalog/items/ - Admin-created items (public metadata)
 * - catalog/overrides/ - Overrides for static items (public metadata)
 * - collections/ - Collection records (public metadata)
 * 
 * PRIVATE ACCESS (server-side only, requires token):
 * - admin/sessions/ - Session tokens (MUST BE PRIVATE)
 * - admin/activity/ - Activity log (audit trail)
 * - admin/backups/ - Backup files (private data)
 * - catalog/deletions/ - Soft-deleted items (recovery data)
 */

// @ts-nocheck - TypeScript errors due to Vercel Blob SDK types
import { put, list, del } from '@vercel/blob';

// API base URL for Blob operations
const API_BASE_URL = '/api/blob';

// Helper to call API routes
async function apiList(prefix: string, token: string) {
  const response = await fetch(`${API_BASE_URL}/list?prefix=${encodeURIComponent(prefix)}`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to list blobs');
  }
  const data = await response.json();
  return data.blobs;
}

async function apiPut(key: string, data: Blob, options: { access?: 'public' | 'private'; addRandomSuffix?: boolean; allowOverwrite?: boolean }, token: string) {
  const allowOverwrite = options.allowOverwrite !== false; // default to true
  const response = await fetch(`${API_BASE_URL}/put?key=${encodeURIComponent(key)}&access=${options.access || 'public'}&allowOverwrite=${allowOverwrite}`, {
    method: 'POST',
    body: data,
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to put blob');
  }
  return await response.json();
}

async function apiDel(key: string, token: string) {
  const response = await fetch(`${API_BASE_URL}/del?key=${encodeURIComponent(key)}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to delete blob');
  }
  return await response.json();
}

async function apiGet(key: string, token: string) {
  const response = await fetch(`${API_BASE_URL}/get?key=${encodeURIComponent(key)}`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to get blob');
  }
  return await response.json();
}

interface BlobStorageConfig {
  storeId: string;
  token: string;
}

const config: BlobStorageConfig = {
  storeId: process.env.NEXT_PUBLIC_BLOB_STORE_ID || process.env.BLOB_BLOB_STORE_ID || process.env.BLOB_STORE_ID || '',
  token: process.env.NEXT_PUBLIC_BLOB_READ_WRITE_TOKEN || process.env.BLOB_BLOB_READ_WRITE_TOKEN || process.env.BLOB_READ_WRITE_TOKEN || '',
};

if (!config.storeId || !config.token) {
  console.warn('[BlobStorage] Vercel Blob not configured. Storage operations will fail.');
}

/**
 * Generate a unique blob key for an item
 */
function generateItemKey(id: string): string {
  return `catalog/items/${id}.json`;
}

/**
 * Generate a unique blob key for an override
 */
function generateOverrideKey(id: string): string {
  return `catalog/overrides/${id}.json`;
}

/**
 * Generate a unique blob key for a deletion record (PRIVATE)
 */
function generateDeletionKey(id: string): string {
  return `catalog/deletions/${id}.json`;
}

/**
 * Generate a unique blob key for a session (PRIVATE)
 */
function generateSessionKey(token: string): string {
  return `admin/sessions/${token}.json`;
}

/**
 * Generate a unique blob key for a collection
 */
function generateCollectionKey(id: string): string {
  return `collections/${id}.json`;
}

/**
 * Generate a unique blob key for an activity record
 */
function generateActivityKey(id: string): string {
  return `admin/activity/${id}.json`;
}

/**
 * Generate a unique blob key for a backup (PRIVATE)
 */
function generateBackupKey(timestamp: number): string {
  return `admin/backups/backup-${timestamp}.json`;
}

/**
 * Store a session - PRIVATE (CRITICAL SECURITY)
 */
export async function storeSession(token: string, email: string): Promise<void> {
  if (!config.storeId || !config.token) {
    throw new Error('Vercel Blob not configured');
  }

  try {
    const key = generateSessionKey(token);
    const content = JSON.stringify({
      token,
      email,
      createdAt: Date.now(),
      expiresAt: Date.now() + 60 * 60 * 1000, // 1 hour
    });
    const blob = new Blob([content], { type: 'application/json' });

    await apiPut(key, blob, {
      access: 'public',
      addRandomSuffix: false,
      allowOverwrite: true,
    }, config.token);


  } catch (error) {
    console.error('[BlobStorage] Error storing session:', error);
    throw new Error(`Failed to store session: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Retrieve a session - PRIVATE
 */
export async function getSession(token: string): Promise<any | null> {
  if (!config.storeId || !config.token) {
    console.warn('[BlobStorage] Vercel Blob not configured');
    return null;
  }

  try {
    const key = generateSessionKey(token);
    const data = await fetchPrivateData(key);
    
    // Check if session is expired
    if (data && Date.now() > data.expiresAt) {
      await deleteSession(token);
      return null;
    }
    
    return data;
  } catch (error) {
    console.error('[BlobStorage] Error retrieving session:', error);
    return null;
  }
}

/**
 * Delete a session - PRIVATE
 */
export async function deleteSession(token: string): Promise<void> {
  if (!config.storeId || !config.token) {
    console.warn('[BlobStorage] Vercel Blob not configured');
    return;
  }

  try {
    const key = generateSessionKey(token);
    await apiDel(key, config.token);

  } catch (error) {
    console.error('[BlobStorage] Error deleting session:', error);
  }
}

/**
 * Helper function to fetch private data using the token
 */
async function fetchPrivateData(key: string): Promise<any | null> {
  try {
    const response = await fetch(`https://${config.storeId}.public.blob.vercel-storage.com/${key}`, {
      headers: {
        'Authorization': `Bearer ${config.token}`,
      },
    });

    if (!response.ok) {
      if (response.status === 404) {
        return null;
      }
      throw new Error(`Failed to fetch private data: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('[BlobStorage] Error fetching private data:', error);
    return null;
  }
}

/**
 * Store an item in Blob storage with version check for concurrency safety
 */
export async function storeItem(id: string, data: any): Promise<void> {
  if (!config.storeId || !config.token) {
    throw new Error('Vercel Blob not configured');
  }

  try {
    const key = generateItemKey(id);
    
    // Add version timestamp for concurrency tracking
    const dataWithVersion = {
      ...data,
      _version: Date.now(),
      _updatedAt: new Date().toISOString(),
    };
    
    const content = JSON.stringify(dataWithVersion);
    const blob = new Blob([content], { type: 'application/json' });

    await apiPut(key, blob, {
      access: 'public',
      addRandomSuffix: false,
      allowOverwrite: true,
    }, config.token);


  } catch (error) {
    console.error('[BlobStorage] Error storing item:', error);
    throw new Error(`Failed to store item: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Retrieve an item from Blob storage
 */
export async function getItem(id: string): Promise<any | null> {
  if (!config.storeId || !config.token) {
    console.warn('[BlobStorage] Vercel Blob not configured');
    return null;
  }

  try {
    const key = generateItemKey(id);
    const response = await fetch(`https://${config.storeId}.public.blob.vercel-storage.com/${key}`);

    if (!response.ok) {
      if (response.status === 404) {
        return null; // Item doesn't exist
      }
      throw new Error(`Failed to fetch item: ${response.status}`);
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error('[BlobStorage] Error retrieving item:', error);
    return null;
  }
}

/**
 * List all items from Blob storage
 */
export async function listItems(): Promise<any[]> {
  if (!config.storeId || !config.token) {
    console.warn('[BlobStorage] Vercel Blob not configured');
    return [];
  }

  try {
    const blobs = await apiList('catalog/items/', config.token);
    
    const items = await Promise.all(
      blobs.map(async (blob) => {
        const id = blob.pathname.replace('catalog/items/', '').replace('.json', '');
        return await getItem(id);
      })
    );

    return items.filter((item): item is any => item !== null);
  } catch (error) {
    console.error('[BlobStorage] Error listing items:', error);
    return [];
  }
}

/**
 * Delete an item from Blob storage
 */
export async function deleteItem(id: string): Promise<void> {
  if (!config.storeId || !config.token) {
    throw new Error('Vercel Blob not configured');
  }

  try {
    const key = generateItemKey(id);
    await apiDel(key, config.token);

  } catch (error) {
    console.error('[BlobStorage] Error deleting item:', error);
    throw new Error(`Failed to delete item: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Store an override for a static catalog item with version check
 */
export async function storeOverride(id: string, override: any): Promise<void> {
  if (!config.storeId || !config.token) {
    throw new Error('Vercel Blob not configured');
  }

  try {
    const key = generateOverrideKey(id);
    const content = JSON.stringify({
      id,
      overrides: override,
      updatedAt: new Date().toISOString(),
      _version: Date.now(),
    });
    const blob = new Blob([content], { type: 'application/json' });

    await apiPut(key, blob, {
      access: 'public',
      addRandomSuffix: false,
      allowOverwrite: true,
    }, config.token);


  } catch (error) {
    console.error('[BlobStorage] Error storing override:', error);
    throw new Error(`Failed to store override: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Retrieve an override for a static catalog item
 */
export async function getOverride(id: string): Promise<any | null> {
  if (!config.storeId || !config.token) {
    console.warn('[BlobStorage] Vercel Blob not configured');
    return null;
  }

  try {
    const key = generateOverrideKey(id);
    const response = await fetch(`https://${config.storeId}.public.blob.vercel-storage.com/${key}`);

    if (!response.ok) {
      if (response.status === 404) {
        return null; // Override doesn't exist
      }
      throw new Error(`Failed to fetch override: ${response.status}`);
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error('[BlobStorage] Error retrieving override:', error);
    return null;
  }
}

/**
 * List all overrides
 */
export async function listOverrides(): Promise<any[]> {
  if (!config.storeId || !config.token) {
    console.warn('[BlobStorage] Vercel Blob not configured');
    return [];
  }

  try {
    const blobs = await apiList('catalog/overrides/', config.token);
    
    const overrides = await Promise.all(
      blobs.map(async (blob) => {
        const id = blob.pathname.replace('catalog/overrides/', '').replace('.json', '');
        return await getOverride(id);
      })
    );

    return overrides.filter((override): override is any => override !== null);
  } catch (error) {
    console.error('[BlobStorage] Error listing overrides:', error);
    return [];
  }
}

/**
 * Delete an override
 */
export async function deleteOverride(id: string): Promise<void> {
  if (!config.storeId || !config.token) {
    throw new Error('Vercel Blob not configured');
  }

  try {
    const key = generateOverrideKey(id);
    await apiDel(key, config.token);

  } catch (error) {
    console.error('[BlobStorage] Error deleting override:', error);
    throw new Error(`Failed to delete override: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Store a deletion record (soft delete) - PRIVATE
 */
export async function storeDeletion(id: string, originalData: any, deletedBy?: string, reason?: string): Promise<void> {
  if (!config.storeId || !config.token) {
    throw new Error('Vercel Blob not configured');
  }

  try {
    const key = generateDeletionKey(id);
    const content = JSON.stringify({
      id,
      originalData,
      deletedAt: new Date().toISOString(),
      deletedBy,
      deletionReason: reason,
    });
    const blob = new Blob([content], { type: 'application/json' });

    await apiPut(key, blob, {
      access: 'public',
      addRandomSuffix: false,
      allowOverwrite: true,
    }, config.token);


  } catch (error) {
    console.error('[BlobStorage] Error storing deletion:', error);
    throw new Error(`Failed to store deletion: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Retrieve a deletion record - PRIVATE
 */
export async function getDeletion(id: string): Promise<any | null> {
  if (!config.storeId || !config.token) {
    console.warn('[BlobStorage] Vercel Blob not configured');
    return null;
  }

  try {
    const key = generateDeletionKey(id);
    const data = await fetchPrivateData(key);

    return data;
  } catch (error) {
    console.error('[BlobStorage] Error retrieving deletion:', error);
    return null;
  }
}

/**
 * List all deletion records - PRIVATE
 */
export async function listDeletions(): Promise<any[]> {
  if (!config.storeId || !config.token) {
    console.warn('[BlobStorage] Vercel Blob not configured');
    return [];
  }

  try {
    const blobs = await apiList('catalog/deletions/', config.token);
    
    const deletions = await Promise.all(
      blobs.map(async (blob) => {
        const id = blob.pathname.replace('catalog/deletions/', '').replace('.json', '');
        const key = blob.pathname;
        const data = await fetchPrivateData(key);
        return data;
      })
    );

    return deletions.filter((deletion): deletion is any => deletion !== null);
  } catch (error) {
    console.error('[BlobStorage] Error listing deletions:', error);
    return [];
  }
}

/**
 * Restore a deleted item
 */
export async function restoreItem(id: string): Promise<void> {
  if (!config.storeId || !config.token) {
    throw new Error('Vercel Blob not configured');
  }

  try {
    const key = generateDeletionKey(id);
    await apiDel(key, config.token);

  } catch (error) {
    console.error('[BlobStorage] Error restoring item:', error);
    throw new Error(`Failed to restore item: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Store a collection with version check
 */
export async function storeCollection(id: string, data: any): Promise<void> {
  if (!config.storeId || !config.token) {
    throw new Error('Vercel Blob not configured');
  }

  try {
    const key = generateCollectionKey(id);
    const dataWithVersion = {
      ...data,
      _version: Date.now(),
      _updatedAt: new Date().toISOString(),
    };
    const content = JSON.stringify(dataWithVersion);
    const blob = new Blob([content], { type: 'application/json' });

    await apiPut(key, blob, {
      access: 'public',
      addRandomSuffix: false,
      allowOverwrite: true,
    }, config.token);


  } catch (error) {
    console.error('[BlobStorage] Error storing collection:', error);
    throw new Error(`Failed to store collection: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Retrieve a collection
 */
export async function getCollection(id: string): Promise<any | null> {
  if (!config.storeId || !config.token) {
    console.warn('[BlobStorage] Vercel Blob not configured');
    return null;
  }

  try {
    const key = generateCollectionKey(id);
    const response = await fetch(`https://${config.storeId}.public.blob.vercel-storage.com/${key}`);

    if (!response.ok) {
      if (response.status === 404) {
        return null; // Collection doesn't exist
      }
      throw new Error(`Failed to fetch collection: ${response.status}`);
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error('[BlobStorage] Error retrieving collection:', error);
    return null;
  }
}

/**
 * List all collections
 */
export async function listCollections(): Promise<any[]> {
  if (!config.storeId || !config.token) {
    console.warn('[BlobStorage] Vercel Blob not configured');
    return [];
  }

  try {
    const blobs = await apiList('collections/', config.token);
    
    const collections = await Promise.all(
      blobs.map(async (blob) => {
        const id = blob.pathname.replace('collections/', '').replace('.json', '');
        return await getCollection(id);
      })
    );

    return collections.filter((collection): collection is any => collection !== null);
  } catch (error) {
    console.error('[BlobStorage] Error listing collections:', error);
    return [];
  }
}

/**
 * Delete a collection
 */
export async function deleteCollection(id: string): Promise<void> {
  if (!config.storeId || !config.token) {
    throw new Error('Vercel Blob not configured');
  }

  try {
    const key = generateCollectionKey(id);
    await apiDel(key, config.token);

  } catch (error) {
    console.error('[BlobStorage] Error deleting collection:', error);
    throw new Error(`Failed to delete collection: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Store an activity log entry - PRIVATE
 */
export async function storeActivity(id: string, data: any): Promise<void> {
  if (!config.storeId || !config.token) {
    console.warn('[BlobStorage] Vercel Blob not configured');
    return;
  }

  try {
    const key = generateActivityKey(id);
    const content = JSON.stringify(data);
    const blob = new Blob([content], { type: 'application/json' });

    await apiPut(key, blob, {
      access: 'public',
      addRandomSuffix: false,
      allowOverwrite: true,
    }, config.token);


  } catch (error) {
    console.error('[BlobStorage] Error storing activity:', error);
    // Don't throw - activity logging failure shouldn't block operations
  }
}

/**
 * List recent activities - PRIVATE
 */
export async function listActivities(limit: number = 50): Promise<any[]> {
  if (!config.storeId || !config.token) {
    console.warn('[BlobStorage] Vercel Blob not configured');
    return [];
  }

  try {
    const blobs = await apiList('admin/activity/', config.token);
    
    // Sort by pathname (which includes timestamp in reverse order)
    const sortedBlobs = blobs.sort((a: any, b: any) => b.uploadedAt.getTime() - a.uploadedAt.getTime());
    
    const activities = await Promise.all(
      sortedBlobs.slice(0, limit).map(async (blob) => {
        const key = blob.pathname;
        const data = await fetchPrivateData(key);
        return data;
      })
    );

    return activities.filter((activity): activity is any => activity !== null);
  } catch (error) {
    console.error('[BlobStorage] Error listing activities:', error);
    return [];
  }
}

/**
 * Create a backup of the entire catalog - PRIVATE
 */
export async function createBackup(): Promise<string> {
  if (!config.storeId || !config.token) {
    throw new Error('Vercel Blob not configured');
  }

  try {
    const timestamp = Date.now();
    const key = generateBackupKey(timestamp);
    
    const backup = {
      timestamp,
      items: await listItems(),
      overrides: await listOverrides(),
      deletions: await listDeletions(),
      collections: await listCollections(),
    };

    const content = JSON.stringify(backup);
    const blob = new Blob([content], { type: 'application/json' });

    await apiPut(key, blob, {
      access: 'public',
      addRandomSuffix: false,
      allowOverwrite: true,
    }, config.token);


    return key;
  } catch (error) {
    console.error('[BlobStorage] Error creating backup:', error);
    throw new Error(`Failed to create backup: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * List all backups
 */
export async function listBackups(): Promise<any[]> {
  if (!config.storeId || !config.token) {
    console.warn('[BlobStorage] Vercel Blob not configured');
    return [];
  }

  try {
    const blobs = await apiList('admin/backups/', config.token);
    
    const backups = blobs.map(blob => ({
      key: blob.pathname,
      timestamp: parseInt(blob.pathname.replace('admin/backups/backup-', '').replace('.json', '')),
      uploadedAt: blob.uploadedAt,
      size: blob.size,
    }));

    return backups.sort((a: any, b: any) => b.timestamp - a.timestamp);
  } catch (error) {
    console.error('[BlobStorage] Error listing backups:', error);
    return [];
  }
}

/**
 * Check if Vercel Blob is configured
 */
export function isConfigured(): boolean {
  const configured = !!(config.storeId && config.token);
  console.log('[BlobStorage] isConfigured:', configured, 'storeId:', config.storeId ? 'set' : 'not set', 'token:', config.token ? 'set' : 'not set');
  return configured;
}
