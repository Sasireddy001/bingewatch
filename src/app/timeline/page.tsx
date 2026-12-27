'use client';

import { useMediaStoreV2 } from '@/store/mediaStoreV2';

export default function TimelinePage() {
  const { items } = useMediaStoreV2();

  const sortedItems = [...items].sort((a, b) => 
    new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  return (
    <div style={{ padding: '24px' }}>
      <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', marginBottom: '16px' }}>
        Timeline
      </h1>
      <p style={{ color: '#9ca3af', marginBottom: '24px' }}>
        Recently updated items
      </p>

      {sortedItems.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '64px 24px', color: '#9ca3af' }}>
          No items yet
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {sortedItems.map((item, index) => (
            <div
              key={item.id}
              style={{
                backgroundColor: '#171717',
                border: '1px solid #262626',
                borderRadius: '12px',
                padding: '20px',
                position: 'relative',
              }}
            >
              <div style={{ position: 'absolute', left: '10px', top: '20px', width: '4px', height: '60px', backgroundColor: '#10b981', borderRadius: '2px' }} />
              <div style={{ marginLeft: '24px' }}>
                <div style={{ fontSize: '18px', fontWeight: '600', color: '#ffffff', marginBottom: '8px' }}>
                  {item.title}
                </div>
                <div style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '4px' }}>
                  {item.type} • {item.releaseYear}
                </div>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>
                  Updated: {new Date(item.updatedAt).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
