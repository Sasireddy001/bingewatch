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

  // Show loading state while fetching
  if (isLoading) {
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        minHeight: '50vh',
        flexDirection: 'column',
        gap: '16px'
      }}>
        <div style={{ 
          width: '40px', 
          height: '40px', 
          border: '3px solid rgba(168, 85, 247, 0.2)', 
          borderTopColor: '#a855f7', 
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }} />
        <p style={{ color: '#a3a3a3', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>
          Loading catalog...
        </p>
      </div>
    );
  }

  return null;
}
