'use client';

import { useState, useMemo } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { Clock, Search, X, Edit, Trash2, Calendar } from 'lucide-react';
import Link from 'next/link';

export default function WatchHistoryPage() {
  const { items, deleteItem } = useMediaStoreV2();
  const [searchQuery, setSearchQuery] = useState('');

  const itemsWithHistory = useMemo(() => {
    let filtered = items.filter(item => 
      item.watchHistory && item.watchHistory.length > 0
    );

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(item =>
        item.title.toLowerCase().includes(query) ||
        (item.description && item.description.toLowerCase().includes(query))
      );
    }

    // Sort by most recent watch history entry
    filtered.sort((a, b) => {
      const aLatest = a.watchHistory?.[a.watchHistory.length - 1]?.date || '';
      const bLatest = b.watchHistory?.[b.watchHistory.length - 1]?.date || '';
      return new Date(bLatest).getTime() - new Date(aLatest).getTime();
    });

    return filtered;
  }, [items, searchQuery]);

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this item?')) {
      try {
        await deleteItem(id);
      } catch (error) {
        alert('Failed to delete item');
      }
    }
  };

  const formatDate = (dateString: string | Date) => {
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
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
          <Clock style={{ width: '32px', height: '32px', color: '#06b6d4' }} />
          Watch History
        </h1>
        <p style={{ color: '#9ca3af', margin: 0 }}>
          {itemsWithHistory.length} items with watch history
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
            placeholder="Search watch history..."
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
      {itemsWithHistory.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '64px 24px',
          color: '#9ca3af',
        }}>
          {searchQuery ? 'No items match your search.' : 'No watch history yet. Items will appear here once you start tracking your viewing progress.'}
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '16px',
        }}>
          {itemsWithHistory.map((item) => (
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

                {/* Latest Watch Entry */}
                {item.watchHistory && item.watchHistory.length > 0 && (
                  <div style={{
                    backgroundColor: '#262626',
                    borderRadius: '8px',
                    padding: '12px',
                    marginBottom: '12px',
                  }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '12px',
                      color: '#9ca3af',
                      marginBottom: '4px',
                    }}>
                      <Calendar style={{ width: '14px', height: '14px' }} />
                      Last watched
                    </div>
                    <div style={{
                      fontSize: '13px',
                      color: '#ffffff',
                      fontWeight: '500',
                    }}>
                      {formatDate(item.watchHistory[item.watchHistory.length - 1].date)}
                    </div>
                    <div style={{
                      fontSize: '12px',
                      color: '#9ca3af',
                      marginTop: '4px',
                    }}>
                      {item.watchHistory.length} total entry{item.watchHistory.length > 1 ? 'ies' : 'y'}
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', gap: '8px' }}>
                  <Link
                    href={`/admin/edit/${item.id}`}
                    style={{
                      flex: 1,
                      backgroundColor: '#262626',
                      border: '1px solid #333333',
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
                    onClick={() => handleDelete(item.id)}
                    style={{
                      backgroundColor: '#262626',
                      border: '1px solid #333333',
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
