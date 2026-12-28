'use client';

import { useState } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { Plus, Music, Trash2, Edit } from 'lucide-react';

export default function MusicPage() {
  const { items, addItem, updateItem, deleteItem } = useMediaStoreV2();
  const [isAdding, setIsAdding] = useState(false);
  const [editingItem, setEditingItem] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    albumName: '',
    artistName: '',
    albumImage: '',
    artistImage: '',
    description: '',
    category: '',
    genres: [] as string[],
    poster: '',
    banner: '',
    releaseYear: new Date().getFullYear(),
    personalRating: 0,
    personalReview: '',
    isFavorite: false,
    language: 'English',
    tags: [] as string[],
    collections: [] as string[],
  });

  const musicItems = items.filter(item => item.type === 'music');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Form validation
    if (!formData.title || formData.title.trim() === '') {
      alert('Please enter a song name.');
      return;
    }

    if (!formData.albumName || formData.albumName.trim() === '') {
      alert('Please enter an album name.');
      return;
    }

    if (!formData.artistName || formData.artistName.trim() === '') {
      alert('Please enter an artist name.');
      return;
    }

    // Check for duplicates
    if (!editingItem) {
      const duplicate = musicItems.find(
        existingItem => existingItem.title.toLowerCase() === formData.title.toLowerCase() && existingItem.type === 'music'
      );

      if (duplicate) {
        alert(`A music item with the title "${formData.title}" already exists in your catalog.`);
        return;
      }
    }

    try {
      if (editingItem) {
        await updateItem(editingItem, formData);
        setEditingItem(null);
      } else {
        await addItem({
          ...formData,
          type: 'music',
          status: 'completed',
          watchHistory: [],
        });
      }
      resetForm();
    } catch (error) {
      console.error('Failed to save music item:', error);
      alert('Failed to save music item. Please try again.');
    }
  };

  const handleEdit = (item: any) => {
    setEditingItem(item.id);
    setFormData({
      title: item.title,
      albumName: item.albumName || '',
      artistName: item.artistName || '',
      albumImage: item.albumImage || '',
      artistImage: item.artistImage || '',
      description: item.description || '',
      category: item.category || '',
      genres: item.genres || [],
      poster: item.poster || '',
      banner: item.banner || '',
      releaseYear: item.releaseYear || new Date().getFullYear(),
      personalRating: item.personalRating || 0,
      personalReview: item.personalReview || '',
      isFavorite: item.isFavorite || false,
      language: item.language || 'English',
      tags: item.tags || [],
      collections: item.collections || [],
    });
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this music item?')) {
      try {
        await deleteItem(id);
      } catch (error) {
        alert('Failed to delete music item');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      albumName: '',
      artistName: '',
      albumImage: '',
      artistImage: '',
      description: '',
      category: '',
      genres: [],
      poster: '',
      banner: '',
      releaseYear: new Date().getFullYear(),
      personalRating: 0,
      personalReview: '',
      isFavorite: false,
      language: 'English',
      tags: [],
      collections: [],
    });
    setIsAdding(false);
    setEditingItem(null);
  };

  return (
    <>
      <style jsx>{`
        @media (max-width: 768px) {
          .form-grid {
            grid-template-columns: 1fr !important;
          }
          .music-grid {
            grid-template-columns: 1fr !important;
          }
          .action-buttons {
            flex-direction: column !important;
          }
          .action-buttons button {
            width: 100% !important;
          }
        }
      `}</style>
      <div style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', fontFamily: 'Inter, sans-serif' }}>
            Music Management
          </h1>
          <button
            onClick={() => setIsAdding(true)}
            style={{
              padding: '12px 24px',
              backgroundColor: '#10b981',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              fontWeight: '600',
              fontSize: '14px',
              fontFamily: 'Inter, sans-serif',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <Plus size={18} />
            Add Music
          </button>
        </div>

      {(isAdding || editingItem) && (
        <div style={{
          backgroundColor: '#1a1a1a',
          border: '1px solid #333333',
          borderRadius: '12px',
          padding: '24px',
          marginBottom: '24px',
        }}>
          <h2 style={{ fontSize: '20px', fontWeight: '600', color: '#ffffff', marginBottom: '16px', fontFamily: 'Inter, sans-serif' }}>
            {editingItem ? 'Edit Music' : 'Add New Music'}
          </h2>
          <form onSubmit={handleSubmit}>
            <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', color: '#9ca3af', marginBottom: '8px', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>
                  Song Name *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#262626',
                    border: '1px solid #404040',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                    fontFamily: 'Inter, sans-serif',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#9ca3af', marginBottom: '8px', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>
                  Album *
                </label>
                <input
                  type="text"
                  value={formData.albumName}
                  onChange={(e) => setFormData({ ...formData, albumName: e.target.value })}
                  required
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#262626',
                    border: '1px solid #404040',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                    fontFamily: 'Inter, sans-serif',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#9ca3af', marginBottom: '8px', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>
                  Artist / Singer *
                </label>
                <input
                  type="text"
                  value={formData.artistName}
                  onChange={(e) => setFormData({ ...formData, artistName: e.target.value })}
                  required
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#262626',
                    border: '1px solid #404040',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                    fontFamily: 'Inter, sans-serif',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#9ca3af', marginBottom: '8px', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>
                  Year
                </label>
                <input
                  type="number"
                  value={formData.releaseYear}
                  onChange={(e) => setFormData({ ...formData, releaseYear: parseInt(e.target.value) })}
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#262626',
                    border: '1px solid #404040',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                    fontFamily: 'Inter, sans-serif',
                  }}
                />
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', color: '#9ca3af', marginBottom: '8px', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>
                Album Cover URL
              </label>
              <input
                type="text"
                value={formData.albumImage}
                onChange={(e) => setFormData({ ...formData, albumImage: e.target.value })}
                placeholder="https://..."
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: '#262626',
                  border: '1px solid #404040',
                  borderRadius: '6px',
                  color: '#ffffff',
                  fontSize: '14px',
                  fontFamily: 'Inter, sans-serif',
                }}
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', color: '#9ca3af', marginBottom: '8px', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>
                Artist Photo URL
              </label>
              <input
                type="text"
                value={formData.artistImage}
                onChange={(e) => setFormData({ ...formData, artistImage: e.target.value })}
                placeholder="https://..."
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: '#262626',
                  border: '1px solid #404040',
                  borderRadius: '6px',
                  color: '#ffffff',
                  fontSize: '14px',
                  fontFamily: 'Inter, sans-serif',
                }}
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', color: '#9ca3af', marginBottom: '8px', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={4}
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: '#262626',
                  border: '1px solid #404040',
                  borderRadius: '6px',
                  color: '#ffffff',
                  fontSize: '14px',
                  fontFamily: 'Inter, sans-serif',
                  resize: 'vertical',
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={resetForm}
                style={{
                  padding: '12px 24px',
                  backgroundColor: '#404040',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: '600',
                  fontSize: '14px',
                  fontFamily: 'Inter, sans-serif',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                style={{
                  padding: '12px 24px',
                  backgroundColor: '#10b981',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: '600',
                  fontSize: '14px',
                  fontFamily: 'Inter, sans-serif',
                  cursor: 'pointer',
                }}
              >
                {editingItem ? 'Update' : 'Add Music'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div style={{
        backgroundColor: '#1a1a1a',
        border: '1px solid #333333',
        borderRadius: '12px',
        padding: '20px',
      }}>
        {musicItems.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#9ca3af' }}>
            <Music size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
            <p style={{ fontSize: '16px', fontFamily: 'Inter, sans-serif' }}>No music items yet</p>
            <p style={{ fontSize: '14px', marginTop: '8px', fontFamily: 'Inter, sans-serif' }}>Click "Add Music" to add your first music item</p>
          </div>
        ) : (
          <div className="music-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
            {musicItems.map((item) => (
              <div
                key={item.id}
                style={{
                  backgroundColor: '#262626',
                  border: '1px solid #404040',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  transition: 'all 0.2s',
                }}
              >
                {item.albumImage && (
                  <img
                    src={item.albumImage}
                    alt={item.title}
                    style={{ width: '100%', height: '160px', objectFit: 'cover' }}
                  />
                )}
                <div style={{ padding: '16px' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#ffffff', marginBottom: '4px', fontFamily: 'Inter, sans-serif' }}>
                    {item.title}
                  </h3>
                  <p style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '4px', fontFamily: 'Inter, sans-serif' }}>
                    {item.albumName}
                  </p>
                  <p style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '12px', fontFamily: 'Inter, sans-serif' }}>
                    {item.artistName}
                  </p>
                  <div className="action-buttons" style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={() => handleEdit(item)}
                      style={{
                        flex: 1,
                        padding: '8px',
                        backgroundColor: '#3b82f6',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '6px',
                        fontSize: '12px',
                        fontFamily: 'Inter, sans-serif',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '4px',
                      }}
                    >
                      <Edit size={14} />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      style={{
                        flex: 1,
                        padding: '8px',
                        backgroundColor: '#ef4444',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '6px',
                        fontSize: '12px',
                        fontFamily: 'Inter, sans-serif',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '4px',
                      }}
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
    </>
  );
}
