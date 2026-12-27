'use client';

import { useState } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import Link from 'next/link';

export default function FavoritesPage() {
  const { items, toggleFavorite } = useMediaStoreV2();
  const [searchQuery, setSearchQuery] = useState('');

  const favoriteItems = items.filter(item => item.isFavorite && (
    !searchQuery || item.title.toLowerCase().includes(searchQuery.toLowerCase())
  ));

  const handleToggleFavorite = async (id: string) => {
    try {
      await toggleFavorite(id);
    } catch (error) {
      alert('Failed to toggle favorite');
    }
  };

  return (
    <div style={{ padding: '24px' }}>
      <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', marginBottom: '16px' }}>
        Favorites
      </h1>
      <p style={{ color: '#9ca3af', marginBottom: '24px' }}>
        {favoriteItems.length} favorite items
      </p>

      <input
        type="text"
        placeholder="Search favorites..."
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

      {favoriteItems.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '64px 24px', color: '#9ca3af' }}>
          No favorites yet
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
          {favoriteItems.map((item) => {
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
                    position: 'relative',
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
                      <div style={{ fontSize: '14px', color: '#ec4899', fontWeight: '600' }}>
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
  );
}
