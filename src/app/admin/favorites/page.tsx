'use client';

import { useState, useMemo } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { Heart, Search, X, Edit, Trash2 } from 'lucide-react';
import Link from 'next/link';

export default function FavoritesManagement() {
  const { items, filterByFavorites, deleteItem, toggleFavorite } = useMediaStoreV2();
  const [searchQuery, setSearchQuery] = useState('');

  const favoriteItems = useMemo(() => {
    let filtered = filterByFavorites();
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(item =>
        item.title.toLowerCase().includes(query) ||
        (item.description && item.description.toLowerCase().includes(query))
      );
    }
    
    return filtered;
  }, [filterByFavorites, searchQuery]);

  const handleRemoveFavorite = async (id: string) => {
    try {
      await toggleFavorite(id);
    } catch (error) {
      alert('Failed to remove favorite');
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this item?')) {
      try {
        await deleteItem(id);
      } catch (error) {
        alert('Failed to delete item');
      }
    }
  };

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{
          fontSize: 'clamp(24px, 4vw, 32px)',
          fontWeight: 'bold',
          color: '#ffffff',
          marginBottom: '8px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}>
          <Heart style={{ width: '32px', height: '32px', color: '#ec4899' }} />
          Favorites
        </h1>
        <p style={{ color: '#9ca3af', margin: 0 }}>
          {favoriteItems.length} favorite items
        </p>
      </div>

      {/* Search */}
      <div style={{
        marginBottom: '24px',
        display: 'flex',
        gap: '12px',
      }}>
        <div style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          backgroundColor: '#171717',
          border: '1px solid #262626',
          padding: '12px 16px',
          borderRadius: '8px',
        }}>
          <Search style={{ width: '16px', height: '16px', color: '#9ca3af' }} />
          <input
            type="text"
            placeholder="Search favorites..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              backgroundColor: 'transparent',
              border: 'none',
              color: '#ffffff',
              fontSize: '14px',
              outline: 'none',
              flex: 1,
            }}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              style={{
                backgroundColor: 'transparent',
                border: 'none',
                color: '#9ca3af',
                cursor: 'pointer',
                padding: '4px',
              }}
            >
              <X style={{ width: '16px', height: '16px' }} />
            </button>
          )}
        </div>
      </div>

      {/* Items Grid */}
      {favoriteItems.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '64px 24px',
          color: '#9ca3af',
        }}>
          {searchQuery ? 'No favorites match your search.' : 'No favorites yet. Mark items as favorites to see them here.'}
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '16px',
        }}>
          {favoriteItems.map((item) => (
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
                  style={{
                    width: '100%',
                    height: '200px',
                    objectFit: 'cover',
                  }}
                />
              )}

              <div style={{ padding: '16px' }}>
                <div style={{
                  fontSize: '16px',
                  fontWeight: '600',
                  color: '#ffffff',
                  marginBottom: '8px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}>
                  {item.title}
                </div>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '12px',
                  fontSize: '14px',
                  color: '#9ca3af',
                }}>
                  <span style={{
                    backgroundColor: '#262626',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    textTransform: 'capitalize',
                  }}>
                    {item.type}
                  </span>
                  <span>•</span>
                  <span>{item.releaseYear}</span>
                </div>
                {item.personalRating && (
                  <div style={{
                    fontSize: '14px',
                    color: '#ec4899',
                    fontWeight: '600',
                    marginBottom: '12px',
                  }}>
                    Rating: {item.personalRating}/10
                  </div>
                )}
                <div style={{ display: 'flex', gap: '8px' }}>
                  <Link
                    href={`/admin/edit/${item.id}`}
                    style={{
                      flex: 1,
                      backgroundColor: '#262626',
                      border: '1px solid #262626',
                      color: '#ffffff',
                      padding: '8px',
                      borderRadius: '6px',
                      textAlign: 'center',
                      textDecoration: 'none',
                      fontSize: '13px',
                      cursor: 'pointer',
                    }}
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => handleRemoveFavorite(item.id)}
                    style={{
                      backgroundColor: '#262626',
                      border: '1px solid #334155',
                      color: '#ec4899',
                      padding: '8px',
                      borderRadius: '6px',
                      cursor: 'pointer',
                    }}
                  >
                    <Heart style={{ width: '14px', height: '14px', fill: 'currentColor' }} />
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    style={{
                      backgroundColor: '#262626',
                      border: '1px solid #334155',
                      color: '#ef4444',
                      padding: '8px',
                      borderRadius: '6px',
                      cursor: 'pointer',
                    }}
                  >
                    <Trash2 style={{ width: '14px', height: '14px' }} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
