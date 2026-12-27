'use client';

import { useState } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';

export default function WatchHistoryPage() {
  const { items, deleteItem } = useMediaStoreV2();
  const [searchQuery, setSearchQuery] = useState('');

  const itemsWithHistory = items.filter(item =>
    item.watchHistory && item.watchHistory.length > 0 &&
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

  const formatDate = (dateString: string | Date) => {
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div style={{ padding: '24px' }}>
      <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', marginBottom: '16px' }}>
        Watch History
      </h1>
      <p style={{ color: '#9ca3af', marginBottom: '24px' }}>
        {itemsWithHistory.length} items with watch history
      </p>

      <input
        type="text"
        placeholder="Search watch history..."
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

      {itemsWithHistory.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '64px 24px', color: '#9ca3af' }}>
          No watch history yet
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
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
              <div style={{ padding: '16px' }}>
                <div style={{ fontSize: '16px', fontWeight: '600', color: '#ffffff', marginBottom: '8px' }}>
                  {item.title}
                </div>
                <div style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '8px' }}>
                  {item.type} • {item.releaseYear}
                </div>
                {item.watchHistory && item.watchHistory.length > 0 && (
                  <div style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '12px' }}>
                    Last watched: {formatDate(item.watchHistory[item.watchHistory.length - 1].date)}
                  </div>
                )}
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
          ))}
        </div>
      )}
    </div>
  );
}
