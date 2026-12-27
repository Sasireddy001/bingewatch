'use client';

import { useState } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import Link from 'next/link';

export default function SearchPage() {
  const { items, isLoading } = useMediaStoreV2();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredItems = items.filter(item =>
    !searchQuery ||
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (isLoading) {
    return <div style={{ padding: '24px', color: '#9ca3af' }}>Loading...</div>;
  }

  return (
    <div style={{ padding: '24px' }}>
      <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', marginBottom: '16px' }}>
        Search
      </h1>

      <input
        type="text"
        placeholder="Search all media..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        autoFocus
        style={{
          width: '100%',
          padding: '12px',
          marginBottom: '24px',
          backgroundColor: '#262626',
          border: '1px solid #333333',
          color: '#ffffff',
          borderRadius: '8px',
          outline: 'none',
          fontSize: '16px',
        }}
      />

      {filteredItems.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '64px 24px', color: '#9ca3af' }}>
          No results found
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
          {filteredItems.map((item) => {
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
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
