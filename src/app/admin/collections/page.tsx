'use client';

import { useState } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';

export default function CollectionsManagement() {
  const { collections, addCollection, deleteCollection, items } = useMediaStoreV2();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    color: '#8b5cf6',
    icon: '📁',
  });

  const handleAdd = async () => {
    if (!formData.name || formData.name.trim() === '') {
      alert('Please enter a collection name.');
      return;
    }

    // Check for duplicate collection names
    const duplicate = collections.find(
      existing => existing.name.toLowerCase() === formData.name.toLowerCase()
    );

    if (duplicate) {
      alert('A collection with this name already exists.');
      return;
    }

    try {
      await addCollection(formData);
      setFormData({ name: '', description: '', color: '#8b5cf6', icon: '📁' });
    } catch (error) {
      console.error('Failed to add collection:', error);
      alert('Failed to add collection. Please try again.');
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this collection?')) {
      try {
        await deleteCollection(id);
      } catch (error) {
        alert('Failed to delete collection');
      }
    }
  };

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

      <div style={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '12px', padding: '24px', marginBottom: '24px' }}>
        <h2 style={{ color: '#ffffff', marginBottom: '16px' }}>Add Collection</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <input
            type="text"
            placeholder="Collection name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            style={{
              padding: '12px',
              backgroundColor: '#262626',
              border: '1px solid #333333',
              color: '#ffffff',
              borderRadius: '8px',
              outline: 'none',
            }}
          />
          <button
            onClick={handleAdd}
            disabled={!formData.name}
            style={{
              backgroundColor: formData.name ? '#10b981' : '#1e293b',
              color: '#ffffff',
              border: 'none',
              padding: '12px 24px',
              borderRadius: '8px',
              cursor: formData.name ? 'pointer' : 'not-allowed',
            }}
          >
            Add Collection
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
        {collections.length === 0 ? (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '48px', color: '#9ca3af' }}>
            <p style={{ fontSize: '16px', marginBottom: '8px' }}>No collections yet</p>
            <p style={{ fontSize: '14px' }}>Create your first collection above</p>
          </div>
        ) : (
          collections.map((collection) => (
            <div
              key={collection.id}
              style={{
                backgroundColor: '#171717',
                border: '1px solid #262626',
                borderRadius: '12px',
                padding: '20px',
              }}
            >
              <div style={{ fontSize: '18px', fontWeight: '600', color: '#ffffff', marginBottom: '8px' }}>
                {collection.name}
              </div>
              <div style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '12px' }}>
                {getCollectionItemCount(collection.id)} items
              </div>
              <button
                onClick={() => handleDelete(collection.id)}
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
          ))
        )}
      </div>
    </div>
  );
}
