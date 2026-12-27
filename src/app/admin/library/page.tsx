'use client';

import { useState, useMemo } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { MediaType, MediaStatus } from '@/types/media';

export default function MediaLibrary() {
  const { items, deleteItem, updateItem, isLoading, error } = useMediaStoreV2();
  const [searchQuery, setSearchQuery] = useState('');
  const [editingItem, setEditingItem] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    releaseYear: 0,
    genres: [] as string[],
    personalRating: 0,
    personalReview: '',
    status: 'planned' as MediaStatus,
  });

  const filteredItems = useMemo(() => {
    let filtered = [...items];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(item =>
        item.title.toLowerCase().includes(query) ||
        (item.description && item.description.toLowerCase().includes(query)) ||
        (item.category && item.category.toLowerCase().includes(query))
      );
    }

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

  const handleEdit = (item: any) => {
    setEditingItem(item.id);
    setEditForm({
      title: item.title,
      description: item.description || '',
      releaseYear: item.releaseYear,
      genres: item.genres || [],
      personalRating: item.personalRating || 0,
      personalReview: item.personalReview || '',
      status: item.status || 'planned',
    });
  };

  const handleSaveEdit = async () => {
    if (!editingItem) return;
    
    try {
      await updateItem(editingItem, {
        title: editForm.title,
        description: editForm.description,
        releaseYear: editForm.releaseYear,
        genres: editForm.genres,
        personalRating: editForm.personalRating,
        personalReview: editForm.personalReview,
        status: editForm.status,
      });
      setEditingItem(null);
    } catch (error) {
      alert('Failed to update item');
    }
  };

  const handleCancelEdit = () => {
    setEditingItem(null);
    setEditForm({
      title: '',
      description: '',
      releaseYear: 0,
      genres: [] as string[],
      personalRating: 0,
      personalReview: '',
      status: 'planned',
    });
  };

  if (isLoading) {
    return <div style={{ padding: '24px', color: '#9ca3af' }}>Loading...</div>;
  }

  if (error) {
    return <div style={{ padding: '24px', color: '#ef4444' }}>Error: {error}</div>;
  }

  return (
    <div style={{ padding: '24px' }}>
      <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', marginBottom: '8px' }}>
        Media Library
      </h1>
      <p style={{ color: '#9ca3af', marginBottom: '24px' }}>
        {filteredItems.length} items
      </p>

      <input
        type="text"
        placeholder="Search..."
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

      {filteredItems.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '64px 24px', color: '#9ca3af' }}>
          No items found
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
          {filteredItems.map((item) => (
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
                    onClick={() => handleEdit(item)}
                    style={{
                      flex: 1,
                      backgroundColor: '#3b82f6',
                      color: '#ffffff',
                      border: 'none',
                      padding: '8px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '14px',
                    }}
                  >
                    Edit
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
                      fontSize: '14px',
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

      {/* Edit Modal */}
      {editingItem && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
        }}>
          <div style={{
            backgroundColor: '#171717',
            border: '1px solid #262626',
            borderRadius: '12px',
            padding: '24px',
            maxWidth: '600px',
            width: '90%',
            maxHeight: '90vh',
            overflowY: 'auto',
          }}>
            <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#ffffff', marginBottom: '16px' }}>
              Edit Item
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600' }}>
                  Title
                </label>
                <input
                  type="text"
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#262626',
                    border: '1px solid #333333',
                    color: '#ffffff',
                    borderRadius: '8px',
                    outline: 'none',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600' }}>
                  Description
                </label>
                <textarea
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  rows={4}
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#262626',
                    border: '1px solid #333333',
                    color: '#ffffff',
                    borderRadius: '8px',
                    outline: 'none',
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600' }}>
                    Release Year
                  </label>
                  <input
                    type="number"
                    value={editForm.releaseYear}
                    onChange={(e) => setEditForm({ ...editForm, releaseYear: parseInt(e.target.value) || 0 })}
                    style={{
                      width: '100%',
                      padding: '12px',
                      backgroundColor: '#262626',
                      border: '1px solid #333333',
                      color: '#ffffff',
                      borderRadius: '8px',
                      outline: 'none',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600' }}>
                    Personal Rating (0-10)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    step="0.5"
                    value={editForm.personalRating}
                    onChange={(e) => setEditForm({ ...editForm, personalRating: parseFloat(e.target.value) || 0 })}
                    style={{
                      width: '100%',
                      padding: '12px',
                      backgroundColor: '#262626',
                      border: '1px solid #333333',
                      color: '#ffffff',
                      borderRadius: '8px',
                      outline: 'none',
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600' }}>
                  Genres (comma-separated)
                </label>
                <input
                  type="text"
                  value={editForm.genres.join(', ')}
                  onChange={(e) => setEditForm({ ...editForm, genres: e.target.value.split(',').map(g => g.trim()).filter(Boolean) })}
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#262626',
                    border: '1px solid #333333',
                    color: '#ffffff',
                    borderRadius: '8px',
                    outline: 'none',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600' }}>
                  Status
                </label>
                <select
                  value={editForm.status}
                  onChange={(e) => setEditForm({ ...editForm, status: e.target.value as MediaStatus })}
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#262626',
                    border: '1px solid #333333',
                    color: '#ffffff',
                    borderRadius: '8px',
                    outline: 'none',
                  }}
                >
                  <option value="planned">Planned</option>
                  <option value="watching">Watching</option>
                  <option value="completed">Completed</option>
                  <option value="dropped">Dropped</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600' }}>
                  Personal Review
                </label>
                <textarea
                  value={editForm.personalReview}
                  onChange={(e) => setEditForm({ ...editForm, personalReview: e.target.value })}
                  rows={4}
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#262626',
                    border: '1px solid #333333',
                    color: '#ffffff',
                    borderRadius: '8px',
                    outline: 'none',
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                <button
                  onClick={handleSaveEdit}
                  style={{
                    flex: 1,
                    backgroundColor: '#10b981',
                    color: '#ffffff',
                    border: 'none',
                    padding: '12px 24px',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  Save Changes
                </button>
                <button
                  onClick={handleCancelEdit}
                  style={{
                    flex: 1,
                    backgroundColor: '#262626',
                    border: '1px solid #333333',
                    color: '#ffffff',
                    padding: '12px 24px',
                    borderRadius: '8px',
                    fontSize: '14px',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
