'use client';

import { useEffect, useRef } from 'react';
import { useMediaStore } from '@/store/mediaStore';

/**
 * Hook to sync catalog from Supabase in the background
 * Does not block UI - loads silently after mount
 * Only runs once per session
 */
export function useSupabaseSync() {
  const syncFromCloud = useMediaStore(state => state.syncFromCloud);
  const hasSynced = useRef(false);

  useEffect(() => {
    // Prevent duplicate syncs
    if (hasSynced.current) {
      console.log('[useSupabaseSync] Skipping duplicate sync (already synced this session)');
      return;
    }
    hasSynced.current = true;

    console.log('[useSupabaseSync] Starting background sync...');
    
    // Only sync if we haven't loaded from Supabase yet
    const sync = async () => {
      try {
        await syncFromCloud();
      } catch (error) {
        console.error('[useSupabaseSync] Background sync failed:', error);
      }
    };

    // Small delay to not block initial render
    const timeoutId = setTimeout(() => {
      sync();
    }, 100);

    return () => clearTimeout(timeoutId);
  }, [syncFromCloud]);
}
