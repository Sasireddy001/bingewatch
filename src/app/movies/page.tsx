'use client';

import { useState, useMemo } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import Link from 'next/link';

export default function MoviesPage() {
  const { items, isLoading, error } = useMediaStoreV2();
  const [searchQuery, setSearchQuery] = useState('');

  const movies = useMemo(() => {
    let filtered = items.filter(item => item.type === 'movie');

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(item =>
        item.title.toLowerCase().includes(query) ||
        (item.description && item.description.toLowerCase().includes(query))
      );
    }

    return filtered;
  }, [items, searchQuery]);

  if (isLoading) {
    return <div style={{ padding: '24px', color: '#9ca3af' }}>Loading...</div>;
  }

  if (error) {
    return <div style={{ padding: '24px', color: '#ef4444' }}>Error: {error}</div>;
  }

  return (
    <div style={{ padding: '24px' }}>
      <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', marginBottom: '16px' }}>
        Movies
      </h1>
      <p style={{ color: '#9ca3af', marginBottom: '24px' }}>
        {movies.length} movies
      </p>

      <input
        type="text"
        placeholder="Search movies..."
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

      {movies.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '64px 24px', color: '#9ca3af' }}>
          No movies found
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
          {movies.map((item) => (
            <Link
              key={item.id}
              href={`/movies/${item.id}`}
              style={{ textDecoration: 'none' }}
            >
              <div
                style={{
                  backgroundColor: '#171717',
                  border: '1px solid #262626',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  transition: 'transform 0.2s',
                }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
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
                    {item.releaseYear}
                  </div>
                  {item.personalRating && (
                    <div style={{ fontSize: '14px', color: '#10b981', fontWeight: '600' }}>
                      Rating: {item.personalRating}/10
                    </div>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
