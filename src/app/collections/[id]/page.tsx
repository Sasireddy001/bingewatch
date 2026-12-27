'use client';

import { useParams } from 'next/navigation';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import Link from 'next/link';

export default function CollectionDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const { collections, items } = useMediaStoreV2();
  
  const collection = collections.find(c => c.id === id);
  const collectionItems = items.filter(item => item.collections && item.collections.includes(id));

  if (!id) {
    return <div style={{ padding: '24px', color: '#9ca3af' }}>Invalid ID</div>;
  }

  if (!collection) {
    return <div style={{ padding: '24px', color: '#9ca3af' }}>Collection not found</div>;
  }

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>
          {collection.icon || '📁'}
        </div>
        
        <h1 style={{ fontSize: '36px', fontWeight: 'bold', color: '#ffffff', marginBottom: '16px' }}>
          {collection.name}
        </h1>
        
        {collection.description && (
          <p style={{ color: '#9ca3af', marginBottom: '24px' }}>
            {collection.description}
          </p>
        )}

        <p style={{ color: '#d1d5db', marginBottom: '32px' }}>
          {collectionItems.length} items in this collection
        </p>

        {collectionItems.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '64px 24px', color: '#9ca3af' }}>
            No items in this collection yet
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
            {collectionItems.map((item) => {
              const href = `/${item.type}s/${item.id}`;
              return (
                <Link
                  key={item.id}
                  href={href}
                  style={{ textDecoration: 'none' }}
                >
                  <div
                    style={{
                      backgroundColor: '#171717',
                      border: '1px solid #262626',
                      borderRadius: '12px',
                      overflow: 'hidden',
                      cursor: 'pointer',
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
                      {item.personalRating && (
                        <div style={{ fontSize: '14px', color: '#10b981', fontWeight: '600' }}>
                          Rating: {item.personalRating}/10
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
