/**
 * Activity Logger - Tracks all administrative changes
 * Uses Vercel Postgres for persistence
 */

import { storeActivity, listActivities as listPostgresActivities, isConfigured as postgresIsConfigured } from '@/lib/postgresStorage';

export interface ActivityLogEntry {
  action: string;
  itemId?: string;
  itemType?: string;
  changedFields?: string[];
  previousValues?: any;
  newValues?: any;
  performedBy: string;
  metadata?: any;
}

export async function logActivity(entry: ActivityLogEntry): Promise<void> {
  if (!postgresIsConfigured()) {
    console.warn('[ActivityLogger] Vercel Postgres not configured, activity not logged');
    return;
  }

  try {
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    await storeActivity(id, {
      id,
      action: entry.action,
      itemId: entry.itemId,
      itemType: entry.itemType,
      changedFields: entry.changedFields,
      previousValues: entry.previousValues,
      newValues: entry.newValues,
      performedBy: entry.performedBy,
      metadata: entry.metadata,
      performedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('[ActivityLogger] Exception logging activity:', error);
    // Don't throw - activity logging failure shouldn't block operations
  }
}

export async function getRecentActivity(limit: number = 50): Promise<any[]> {
  if (!postgresIsConfigured()) {
    console.warn('[ActivityLogger] Vercel Postgres not configured');
    return [];
  }

  try {
    return await listPostgresActivities(limit);
  } catch (error) {
    console.error('[ActivityLogger] Exception fetching activity:', error);
    return [];
  }
}

export async function getActivityByItem(itemId: string, limit: number = 20): Promise<any[]> {
  if (!postgresIsConfigured()) {
    return [];
  }

  try {
    const activities = await listPostgresActivities(200); // Get more to filter
    return activities
      .filter(activity => activity.itemId === itemId)
      .slice(0, limit);
  } catch (error) {
    console.error('[ActivityLogger] Exception fetching item activity:', error);
    return [];
  }
}
