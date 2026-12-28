'use client';

import { useEffect, useState, useRef } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';

export function CatalogLoader() {
  const loadCatalog = useMediaStoreV2(state => state.loadCatalog);
  const [isLoading, setIsLoading] = useState(true);
  const hasLoaded = useRef(false);

  useEffect(() => {
    // Prevent duplicate loads
    if (hasLoaded.current) {
      setIsLoading(false);
      return;
    }
    hasLoaded.current = true;

    // Load from Postgres on mount to get latest data
    const loadFromPostgres = async () => {
      try {
        await loadCatalog();
      } catch (error) {
        console.error('[CatalogLoader] Error loading catalog:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadFromPostgres();
  }, [loadCatalog]);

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
