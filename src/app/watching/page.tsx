'use client';

import { useMediaStoreV2 } from '@/store/mediaStoreV2';

export default function WatchingPage() {
  const { items } = useMediaStoreV2();

  const watchingItems = items.filter(item => 
    item.status === 'watching' || item.status === 'playing'
  );

  return (
    <div style={{ padding: '24px' }}>
      <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', marginBottom: '16px' }}>
        Currently Watching
      </h1>
      <p style={{ color: '#9ca3af', marginBottom: '24px' }}>
        {watchingItems.length} items in progress
      </p>

      {watchingItems.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '64px 24px', color: '#9ca3af' }}>
          No items currently being watched
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
          {watchingItems.map((item) => (
            <div
              key={item.id}
              style={{
                backgroundColor: '#171717',
                border: '1px solid #262626',
                borderRadius: '12px',
                overflow: 'hidden',
              }}
            >
              {item.poster && (
                <img
                  src={item.poster}
                  alt={item.title}
                  style={{ width: '100%', height: '200px', objectFit: 'cover' }}
                />
              )}
              <div style={{ padding: '16px' }}>
                <div style={{ fontSize: '16px', fontWeight: '600', color: '#ffffff', marginBottom: '8px' }}>
                  {item.title}
                </div>
                <div style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '8px' }}>
                  {item.type} • {item.releaseYear}
                </div>
                <div style={{ fontSize: '12px', color: '#10b981' }}>
                  Status: {item.status}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
