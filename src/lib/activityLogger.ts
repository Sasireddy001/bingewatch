/**
 * Activity Logger - Tracks all administrative changes
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Use service role key for admin operations
const supabase = supabaseServiceKey 
  ? createClient(supabaseUrl, supabaseServiceKey)
  : (supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null);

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
  if (!supabase) {
    console.warn('[ActivityLogger] Supabase not configured, activity not logged');
    return;
  }

  try {
    const { error } = await supabase
      .from('activity_log')
      .insert({
        action: entry.action,
        item_id: entry.itemId,
        item_type: entry.itemType,
        changed_fields: entry.changedFields,
        previous_values: entry.previousValues,
        new_values: entry.newValues,
        performed_by: entry.performedBy,
        metadata: entry.metadata,
        performed_at: new Date().toISOString(),
      });

    if (error) {
      console.error('[ActivityLogger] Error logging activity:', error);
      // Don't throw - activity logging failure shouldn't block operations
    }
  } catch (error) {
    console.error('[ActivityLogger] Exception logging activity:', error);
    // Don't throw - activity logging failure shouldn't block operations
  }
}

export async function getRecentActivity(limit: number = 50): Promise<any[]> {
  if (!supabase) {
    console.warn('[ActivityLogger] Supabase not configured');
    return [];
  }

  try {
    const { data, error } = await supabase
      .from('activity_log')
      .select('*')
      .order('performed_at', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('[ActivityLogger] Error fetching activity:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('[ActivityLogger] Exception fetching activity:', error);
    return [];
  }
}

export async function getActivityByItem(itemId: string, limit: number = 20): Promise<any[]> {
  if (!supabase) {
    return [];
  }

  try {
    const { data, error } = await supabase
      .from('activity_log')
      .select('*')
      .eq('item_id', itemId)
      .order('performed_at', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('[ActivityLogger] Error fetching item activity:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('[ActivityLogger] Exception fetching item activity:', error);
    return [];
  }
}
