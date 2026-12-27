'use client';

import { useState } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';

export default function MasterpiecesManagement() {
  const { items, deleteItem, updateItem } = useMediaStoreV2();
  const [searchQuery, setSearchQuery] = useState('');

  const masterpieceItems = items.filter(item =>
    ((item.tags && item.tags.includes('Masterpiece')) ||
     (item.collections && item.collections.includes('Masterpieces')) ||
     (item.personalRating && item.personalRating >= 9)) &&
    (!searchQuery || item.title.toLowerCase().includes(searchQuery.toLowerCase()))
  );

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
      <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', marginBottom: '16px' }}>
        Masterpieces
      </h1>
      <p style={{ color: '#9ca3af', marginBottom: '24px' }}>
        {masterpieceItems.length} masterpiece items
      </p>

      <input
        type="text"
        placeholder="Search masterpieces..."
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

      {masterpieceItems.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '64px 24px', color: '#9ca3af' }}>
          No masterpieces yet
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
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
              <div style={{ padding: '16px' }}>
                <div style={{ fontSize: '16px', fontWeight: '600', color: '#ffffff', marginBottom: '8px' }}>
                  {item.title}
                </div>
                <div style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '8px' }}>
                  {item.type} • {item.releaseYear}
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => handleRemoveMasterpiece(item.id)}
                    style={{
                      flex: 1,
                      backgroundColor: '#262626',
                      border: '1px solid #333333',
                      color: '#ffffff',
                      padding: '8px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                    }}
                  >
                    Remove
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    style={{
                      backgroundColor: '#ef4444',
                      color: '#ffffff',
                      border: 'none',
                      padding: '8px 16px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                    }}
                  >
                    Delete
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
