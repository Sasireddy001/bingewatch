'use client';

import { useEffect, useRef } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';

/**
 * Hook to load catalog from Postgres in the background
 * Does not block UI - loads silently after mount
 * Only runs once per session
 */
export function useBlobSync() {
  const loadCatalog = useMediaStoreV2(state => state.loadCatalog);
  const hasLoaded = useRef(false);

  useEffect(() => {
    // Prevent duplicate loads
    if (hasLoaded.current) {
      return;
    }
    hasLoaded.current = true;

    // Load catalog from Postgres
    const load = async () => {
      try {
        await loadCatalog();
      } catch (error) {
        console.error('[useBlobSync] Error loading catalog:', error);
      }
    };

    // Small delay to not block initial render
    const timeoutId = setTimeout(() => {
      load();
    }, 100);

    return () => clearTimeout(timeoutId);
  }, [loadCatalog]);
}
