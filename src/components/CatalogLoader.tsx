'use client';

import { useEffect, useState } from 'react';
import { useMediaStore } from '@/store/mediaStore';

export function CatalogLoader() {
  const syncFromCloud = useMediaStore(state => state.syncFromCloud);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load from Supabase on mount to get latest data
    const loadFromSupabase = async () => {
      try {
        await syncFromCloud();
      } catch (error) {
        console.error('[CatalogLoader] Failed to load from Supabase:', error);
        // Error is already handled in syncFromCloud with fallback to showcase data
      } finally {
        setIsLoading(false);
      }
    };

    loadFromSupabase();
  }, [syncFromCloud]);

  // Optional: Show loading state if needed
  if (isLoading) {
    return null; // Or return a loading component
  }

  return null;
}
