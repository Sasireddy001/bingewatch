'use client';

import { useMediaStoreV2 } from '@/store/mediaStoreV2';

export default function StatisticsPage() {
  const { items, getStatistics } = useMediaStoreV2();
  const stats = getStatistics();

  return (
    <div style={{ padding: '24px' }}>
      <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', marginBottom: '16px' }}>
        Statistics
      </h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '16px' }}>
        <div style={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '12px', padding: '24px' }}>
          <div style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '8px' }}>Total Movies</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff' }}>{stats.totalMovies}</div>
        </div>

        <div style={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '12px', padding: '24px' }}>
          <div style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '8px' }}>Total Anime</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff' }}>{stats.totalAnime}</div>
        </div>

        <div style={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '12px', padding: '24px' }}>
          <div style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '8px' }}>Total Series</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff' }}>{stats.totalSeries}</div>
        </div>

        <div style={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '12px', padding: '24px' }}>
          <div style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '8px' }}>Total Games</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff' }}>{stats.totalGames}</div>
        </div>

        <div style={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '12px', padding: '24px' }}>
          <div style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '8px' }}>Total Music</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff' }}>{stats.totalMusic}</div>
        </div>

        <div style={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '12px', padding: '24px' }}>
          <div style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '8px' }}>Total Favorites</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff' }}>{stats.totalFavorites}</div>
        </div>

        <div style={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '12px', padding: '24px' }}>
          <div style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '8px' }}>Total Items</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff' }}>{items.length}</div>
        </div>
      </div>
    </div>
  );
}
