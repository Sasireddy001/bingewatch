'use client';

import { useState, useMemo } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { Sparkles, Search, X, Edit, Trash2 } from 'lucide-react';
import Link from 'next/link';

export default function MasterpiecesManagement() {
  const { items, deleteItem, updateItem } = useMediaStoreV2();
  const [searchQuery, setSearchQuery] = useState('');

  const masterpieceItems = useMemo(() => {
    let filtered = items.filter(item =>
      (item.tags && item.tags.includes('Masterpiece')) ||
      (item.collections && item.collections.includes('Masterpieces')) ||
      (item.personalRating && item.personalRating >= 9)
    );
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(item =>
        item.title.toLowerCase().includes(query) ||
        (item.description && item.description.toLowerCase().includes(query))
      );
    }
    
    // Sort by personal rating descending
    filtered.sort((a, b) => (b.personalRating || 0) - (a.personalRating || 0));
    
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

  const handleRemoveMasterpiece = async (id: string) => {
    try {
      const item = items.find(i => i.id === id);
      if (item) {
        const newTags = (item.tags || []).filter(t => t !== 'Masterpiece');
        const newCollections = (item.collections || []).filter(c => c !== 'Masterpieces');
        await updateItem(id, { tags: newTags, collections: newCollections });
      }
    } catch (error) {
      alert('Failed to remove masterpiece status');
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
          <Sparkles style={{ width: '32px', height: '32px', color: '#f59e0b' }} />
          Masterpieces
        </h1>
        <p style={{ color: '#9ca3af', margin: 0 }}>
          {masterpieceItems.length} masterpiece items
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
            placeholder="Search masterpieces..."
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
      {masterpieceItems.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '64px 24px',
          color: '#9ca3af',
        }}>
          {searchQuery ? 'No masterpieces match your search.' : 'No masterpieces yet. Mark items as masterpieces to see them here.'}
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '16px',
        }}>
          {masterpieceItems.map((item) => (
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
                    color: '#f59e0b',
                    fontWeight: '600',
                    marginBottom: '12px',
                  }}>
                    Rating: {item.personalRating}/10
                  </div>
                )}
                {item.whyItMattered && (
                  <div style={{
                    fontSize: '13px',
                    color: '#9ca3af',
                    marginBottom: '12px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}>
                    {item.whyItMattered}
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
                    onClick={() => handleRemoveMasterpiece(item.id)}
                    style={{
                      backgroundColor: '#262626',
                      border: '1px solid #334155',
                      color: '#f59e0b',
                      padding: '8px',
                      borderRadius: '6px',
                      cursor: 'pointer',
                    }}
                  >
                    <Sparkles style={{ width: '14px', height: '14px' }} />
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
