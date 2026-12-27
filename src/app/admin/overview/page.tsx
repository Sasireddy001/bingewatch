'use client';

import { useState, useEffect } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { DataBackup } from '@/components/admin/DataBackup';
import { CollectionsManager } from '@/components/admin/CollectionsManager';
import Link from 'next/link';

export default function AdminOverviewContent() {
  const [isMounted, setIsMounted] = useState(false);
  const { items, loadCatalog, isLoading, error } = useMediaStoreV2();

  useEffect(() => {
    setIsMounted(true);
    loadCatalog().catch(err => console.error('Failed to load catalog:', err));
  }, [loadCatalog]);

  const moviesCount = items.filter(item => item.type === 'movie').length;
  const animeCount = items.filter(item => item.type === 'anime').length;
  const seriesCount = items.filter(item => item.type === 'series').length;
  const gamesCount = items.filter(item => item.type === 'game').length;
  const musicCount = items.filter(item => item.type === 'music').length;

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
      <p style={{ color: '#9ca3af', marginBottom: '24px' }}>Items in catalog: {items.length}</p>

      {/* Index Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px', marginBottom: '32px' }}>
        <Link href="/movies" style={{ textDecoration: 'none' }}>
          <div style={{
            backgroundColor: '#171717',
            border: '1px solid #262626',
            borderRadius: '12px',
            padding: '20px',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <div style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '8px' }}>Movies</div>
            <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#ffffff', marginBottom: '4px' }}>
              {moviesCount}
            </div>
            <div style={{ fontSize: '12px', color: '#6b7280' }}>{moviesCount === 1 ? 'item' : 'items'}</div>
          </div>
        </Link>

        <Link href="/anime" style={{ textDecoration: 'none' }}>
          <div style={{
            backgroundColor: '#171717',
            border: '1px solid #262626',
            borderRadius: '12px',
            padding: '20px',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <div style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '8px' }}>Anime</div>
            <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#ffffff', marginBottom: '4px' }}>
              {animeCount}
            </div>
            <div style={{ fontSize: '12px', color: '#6b7280' }}>{animeCount === 1 ? 'item' : 'items'}</div>
          </div>
        </Link>

        <Link href="/series" style={{ textDecoration: 'none' }}>
          <div style={{
            backgroundColor: '#171717',
            border: '1px solid #262626',
            borderRadius: '12px',
            padding: '20px',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <div style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '8px' }}>Series</div>
            <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#ffffff', marginBottom: '4px' }}>
              {seriesCount}
            </div>
            <div style={{ fontSize: '12px', color: '#6b7280' }}>{seriesCount === 1 ? 'item' : 'items'}</div>
          </div>
        </Link>

        <Link href="/games" style={{ textDecoration: 'none' }}>
          <div style={{
            backgroundColor: '#171717',
            border: '1px solid #262626',
            borderRadius: '12px',
            padding: '20px',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <div style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '8px' }}>Games</div>
            <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#ffffff', marginBottom: '4px' }}>
              {gamesCount}
            </div>
            <div style={{ fontSize: '12px', color: '#6b7280' }}>{gamesCount === 1 ? 'item' : 'items'}</div>
          </div>
        </Link>

        <Link href="/music" style={{ textDecoration: 'none' }}>
          <div style={{
            backgroundColor: '#171717',
            border: '1px solid #262626',
            borderRadius: '12px',
            padding: '20px',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <div style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '8px' }}>Music</div>
            <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#ffffff', marginBottom: '4px' }}>
              {musicCount}
            </div>
            <div style={{ fontSize: '12px', color: '#6b7280' }}>{musicCount === 1 ? 'item' : 'items'}</div>
          </div>
        </Link>
      </div>

      <div style={{ marginTop: '32px' }}>
        <DataBackup />
      </div>

      <div style={{ marginTop: '32px' }}>
        <CollectionsManager />
      </div>
    </div>
  );
}
