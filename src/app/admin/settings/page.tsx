'use client';

import { useState } from 'react';

export default function SettingsPage() {
  const [isCleaning, setIsCleaning] = useState(false);
  const [cleanupResult, setCleanupResult] = useState<any>(null);
  const [isSeeding, setIsSeeding] = useState(false);
  const [seedResult, setSeedResult] = useState<any>(null);

  const handleCleanupOrphaned = async () => {
    if (!confirm('This will remove blob data for items that no longer exist in your catalog. Continue?')) {
      return;
    }

    setIsCleaning(true);
    setCleanupResult(null);

    try {
      const response = await fetch('/api/admin/cleanup-orphaned', {
        method: 'POST',
      });

      const data = await response.json();
      setCleanupResult(data);
    } catch (error) {
      setCleanupResult({ error: 'Failed to cleanup orphaned data' });
    } finally {
      setIsCleaning(false);
    }
  };

  const handleSeedCatalog = async () => {
    if (!confirm('This will add Fight Club and Attack on Titan to your blob storage. Continue?')) {
      return;
    }

    setIsSeeding(true);
    setSeedResult(null);

    try {
      const response = await fetch('/api/admin/seed-catalog', {
        method: 'POST',
      });

      const data = await response.json();
      setSeedResult(data);
    } catch (error) {
      setSeedResult({ error: 'Failed to seed catalog' });
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <div style={{ padding: '24px' }}>
      <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', marginBottom: '16px', fontFamily: 'Inter, sans-serif' }}>
        Settings
      </h1>

      <div style={{ 
        backgroundColor: '#1a1a1a', 
        border: '1px solid #333333', 
        borderRadius: '12px', 
        padding: '20px', 
        marginBottom: '24px' 
      }}>
        <h2 style={{ fontSize: '20px', fontWeight: '600', color: '#ffffff', marginBottom: '16px', fontFamily: 'Inter, sans-serif' }}>
          Data Management
        </h2>

        <div style={{ marginBottom: '20px' }}>
          <p style={{ color: '#9ca3af', marginBottom: '12px', fontFamily: 'Inter, sans-serif', fontSize: '14px' }}>
            Remove blob data for items that no longer exist in your catalog.
          </p>
          <button
            onClick={handleCleanupOrphaned}
            disabled={isCleaning}
            style={{
              padding: '12px 24px',
              backgroundColor: isCleaning ? '#1e293b' : '#ef4444',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              fontWeight: '600',
              fontSize: '14px',
              fontFamily: 'Inter, sans-serif',
              cursor: isCleaning ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              if (!isCleaning) {
                e.currentTarget.style.backgroundColor = '#dc2626';
              }
            }}
            onMouseLeave={(e) => {
              if (!isCleaning) {
                e.currentTarget.style.backgroundColor = '#ef4444';
              }
            }}
          >
            {isCleaning ? 'Cleaning...' : 'Cleanup Orphaned Data'}
          </button>
        </div>

        {cleanupResult && (
          <div style={{
            padding: '16px',
            backgroundColor: cleanupResult.error ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
            border: cleanupResult.error ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid rgba(16, 185, 129, 0.3)',
            borderRadius: '8px',
            color: cleanupResult.error ? '#ef4444' : '#10b981',
            fontSize: '14px',
            fontFamily: 'Inter, sans-serif',
          }}>
            {cleanupResult.error ? (
              <div>Error: {cleanupResult.error}</div>
            ) : (
              <div>
                <div style={{ fontWeight: '600', marginBottom: '8px' }}>
                  {cleanupResult.message}
                </div>
                {cleanupResult.deletedBlobs && cleanupResult.deletedBlobs.length > 0 && (
                  <div style={{ fontSize: '12px', marginTop: '8px' }}>
                    Deleted: {cleanupResult.deletedBlobs.join(', ')}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <div style={{ 
        backgroundColor: '#1a1a1a', 
        border: '1px solid #333333', 
        borderRadius: '12px', 
        padding: '20px', 
        marginBottom: '24px' 
      }}>
        <h2 style={{ fontSize: '20px', fontWeight: '600', color: '#ffffff', marginBottom: '16px', fontFamily: 'Inter, sans-serif' }}>
          Seed Catalog
        </h2>

        <div style={{ marginBottom: '20px' }}>
          <p style={{ color: '#9ca3af', marginBottom: '12px', fontFamily: 'Inter, sans-serif', fontSize: '14px' }}>
            Add Fight Club and Attack on Titan to your blob storage from the hardcoded catalog.
          </p>
          <button
            onClick={handleSeedCatalog}
            disabled={isSeeding}
            style={{
              padding: '12px 24px',
              backgroundColor: isSeeding ? '#1e293b' : '#10b981',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              fontWeight: '600',
              fontSize: '14px',
              fontFamily: 'Inter, sans-serif',
              cursor: isSeeding ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              if (!isSeeding) {
                e.currentTarget.style.backgroundColor = '#059669';
              }
            }}
            onMouseLeave={(e) => {
              if (!isSeeding) {
                e.currentTarget.style.backgroundColor = '#10b981';
              }
            }}
          >
            {isSeeding ? 'Seeding...' : 'Seed Catalog Data'}
          </button>
        </div>

        {seedResult && (
          <div style={{
            padding: '16px',
            backgroundColor: seedResult.error ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
            border: seedResult.error ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid rgba(16, 185, 129, 0.3)',
            borderRadius: '8px',
            color: seedResult.error ? '#ef4444' : '#10b981',
            fontSize: '14px',
            fontFamily: 'Inter, sans-serif',
          }}>
            {seedResult.error ? (
              <div>Error: {seedResult.error}</div>
            ) : (
              <div>
                <div style={{ fontWeight: '600', marginBottom: '8px' }}>
                  {seedResult.message}
                </div>
                {seedResult.seededItems && seedResult.seededItems.length > 0 && (
                  <div style={{ fontSize: '12px', marginTop: '8px' }}>
                    Seeded: {seedResult.seededItems.join(', ')}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
