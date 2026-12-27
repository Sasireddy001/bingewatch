'use client';

import { useState } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import Link from 'next/link';

export default function CollectionsPage() {
  const { collections, items } = useMediaStoreV2();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCollections = collections.filter(col =>
    !searchQuery || col.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getCollectionItemCount = (collectionId: string) => {
    return items.filter(item => item.collections && item.collections.includes(collectionId)).length;
  };

  return (
    <div style={{ padding: '24px' }}>
      <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', marginBottom: '16px' }}>
        Collections
      </h1>
      <p style={{ color: '#9ca3af', marginBottom: '24px' }}>
        {collections.length} collections
      </p>

      <input
        type="text"
        placeholder="Search collections..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        style={{
          width: '100%',
          padding: '12px',
          marginBottom: '24px',
          backgroundColor: '#262626',
          border: '1px solid #333333',
          color: '#ffffff',
          borderRadius: '8px',
          outline: 'none',
        }}
      />

      {filteredCollections.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '64px 24px', color: '#9ca3af' }}>
          No collections found
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
          {filteredCollections.map((collection) => (
            <Link
              key={collection.id}
              href={`/collections/${collection.id}`}
              style={{ textDecoration: 'none' }}
            >
              <div
                style={{
                  backgroundColor: '#171717',
                  border: '1px solid #262626',
                  borderRadius: '12px',
                  padding: '24px',
                  cursor: 'pointer',
                  transition: 'transform 0.2s',
                }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
              >
                <div style={{ fontSize: '24px', marginBottom: '12px' }}>
                  {collection.icon || '📁'}
                </div>
                <div style={{ fontSize: '18px', fontWeight: '600', color: '#ffffff', marginBottom: '8px' }}>
                  {collection.name}
                </div>
                {collection.description && (
                  <div style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '12px' }}>
                    {collection.description}
                  </div>
                )}
                <div style={{ fontSize: '14px', color: '#9ca3af' }}>
                  {getCollectionItemCount(collection.id)} items
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
