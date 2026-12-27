'use client';

import { useState, useEffect } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';

export default function AdminOverviewContent() {
  const [isMounted, setIsMounted] = useState(false);
  const { items, loadCatalog, isLoading, error } = useMediaStoreV2();

  useEffect(() => {
    setIsMounted(true);
    loadCatalog().catch(err => console.error('Failed to load catalog:', err));
  }, [loadCatalog]);

  if (!isMounted) {
    return <div style={{ padding: '24px', color: '#9ca3af' }}>Loading...</div>;
  }

  if (isLoading) {
    return <div style={{ padding: '24px', color: '#9ca3af' }}>Loading catalog...</div>;
  }

  if (error) {
    return <div style={{ padding: '24px', color: '#ef4444' }}>Error: {error}</div>;
  }

  return (
    <div style={{ padding: '24px' }}>
      <h1 style={{ color: '#ffffff', fontSize: '32px', marginBottom: '16px' }}>Admin Overview</h1>
      <p style={{ color: '#9ca3af', marginBottom: '24px' }}>Page is loading correctly with store!</p>
      <p style={{ color: '#9ca3af' }}>Items in catalog: {items.length}</p>
    </div>
  );
}
