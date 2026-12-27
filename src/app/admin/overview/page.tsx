'use client';

import { useState, useEffect } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { useAnalytics } from '@/contexts/AnalyticsContext';
import { DataBackup } from '@/components/admin/DataBackup';
import { CollectionsManager } from '@/components/admin/CollectionsManager';
import { SmartImportWizard } from '@/components/admin/SmartImportWizard';
import AddMedia from '@/components/admin/AddMedia';
import MusicManager from '@/components/admin/MusicManager';
import EditMedia from '@/components/admin/EditMedia';

export default function AdminOverviewContent() {
  const [isMounted, setIsMounted] = useState(false);
  const { items, loadCatalog, isLoading, error } = useMediaStoreV2();
  const { uniqueVisitors } = useAnalytics();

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
      <p style={{ color: '#9ca3af', marginBottom: '24px' }}>Testing with DataBackup component...</p>
      <p style={{ color: '#9ca3af', marginBottom: '24px' }}>Items in catalog: {items.length}</p>
      <p style={{ color: '#9ca3af', marginBottom: '24px' }}>Unique visitors: {uniqueVisitors}</p>

      <div style={{ marginTop: '32px' }}>
        <DataBackup />
      </div>

      <div style={{ marginTop: '32px' }}>
        <CollectionsManager />
      </div>

      <div style={{ marginTop: '32px' }}>
        <SmartImportWizard />
      </div>

      <div style={{ marginTop: '32px' }}>
        <AddMedia onImport={() => {}} onCancel={() => {}} />
      </div>

      <div style={{ marginTop: '32px' }}>
        <MusicManager />
      </div>

      <div style={{ marginTop: '32px' }}>
        <EditMedia onCancel={() => {}} />
      </div>
    </div>
  );
}
