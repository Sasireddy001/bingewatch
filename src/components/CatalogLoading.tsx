'use client';

import { useMediaStore } from '@/store/mediaStore';

export function CatalogLoading() {
  const items = useMediaStore(state => state.items);
  
  // If items are empty, we're still loading from Vercel Blob
  // Show a simple loading state
  if (items.length === 0) {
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
