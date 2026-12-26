'use client';

import { useEffect, useState, useRef } from 'react';
import { useMediaStore } from '@/store/mediaStore';

export function CatalogLoader() {
  const syncFromCloud = useMediaStore(state => state.syncFromCloud);
  const [isLoading, setIsLoading] = useState(true);
  const hasLoaded = useRef(false);

  useEffect(() => {
    // Prevent duplicate loads
    if (hasLoaded.current) {
      setIsLoading(false);
      return;
    }
    hasLoaded.current = true;

    // Load from Vercel Blob on mount to get latest data
    const loadFromBlob = async () => {
      try {
        await syncFromCloud();
      } catch (error) {
        // Error is already handled in syncFromCloud with fallback to showcase data
      } finally {
        setIsLoading(false);
      }
    };

    loadFromBlob();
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
