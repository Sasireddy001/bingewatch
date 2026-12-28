'use client';

import { useState, useEffect } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';

export default function MasterpiecesManagement() {
  const { items, deleteItem, updateItem, loadCatalog } = useMediaStoreV2();
  const [searchQuery, setSearchQuery] = useState('');

  // Load catalog on mount
  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const masterpieceItems = items.filter(item =>
    ((item.tags && item.tags.includes('Masterpiece')) ||
     (item.collections && item.collections.includes('Masterpieces')) ||
     (item.personalRating && item.personalRating >= 9)) &&
    (!searchQuery || item.title.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Debug logging
  useEffect(() => {
    console.log('[Masterpieces Admin] Total items:', items.length);
    console.log('[Masterpieces Admin] Items with Masterpiece tag:', items.filter(i => i.tags?.includes('Masterpiece')).map(i => ({ id: i.id, title: i.title })));
    console.log('[Masterpieces Admin] Items in Masterpieces collection:', items.filter(i => i.collections?.includes('Masterpieces')).map(i => ({ id: i.id, title: i.title })));
    console.log('[Masterpieces Admin] Items with rating >= 9:', items.filter(i => i.personalRating && i.personalRating >= 9).map(i => ({ id: i.id, title: i.title, rating: i.personalRating })));
  }, [items]);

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
      <p style={{ color: '#9ca3af', marginBottom: '16px' }}>
        Total items in library: {items.length}
      </p>
      <p style={{ color: '#9ca3af', marginBottom: '24px' }}>
        Masterpiece items: {masterpieceItems.length}
      </p>

      <input
        type="text"
        placeholder="Search masterpieces..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        style={{
          width: '100%',
          padding: '12px',
          marginBottom: '16px',
          backgroundColor: '#262626',
          border: '1px solid #333333',
          color: '#ffffff',
          borderRadius: '8px',
          outline: 'none',
        }}
      />

      {/* Debug section */}
      <div style={{ marginBottom: '24px', padding: '16px', backgroundColor: '#1a1a1a', border: '1px solid #333', borderRadius: '8px' }}>
        <h3 style={{ color: '#ffffff', marginBottom: '12px', fontSize: '14px' }}>Debug Info</h3>
        <div style={{ color: '#9ca3af', fontSize: '12px', marginBottom: '8px' }}>
          Items with "Masterpiece" tag: {items.filter(i => i.tags?.includes('Masterpiece')).length}
        </div>
        <div style={{ color: '#9ca3af', fontSize: '12px', marginBottom: '8px' }}>
          Items in "Masterpieces" collection: {items.filter(i => i.collections?.includes('Masterpieces')).length}
        </div>
        <div style={{ color: '#9ca3af', fontSize: '12px' }}>
          Items with rating ≥ 9: {items.filter(i => i.personalRating && i.personalRating >= 9).length}
        </div>
      </div>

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
