'use client';

import { useState } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { Plus, Gamepad2, Trash2, Edit } from 'lucide-react';

export default function GamesPage() {
  const { items, addItem, updateItem, deleteItem } = useMediaStoreV2();
  const [isAdding, setIsAdding] = useState(false);
  const [editingItem, setEditingItem] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    poster: '',
    banner: '',
    releaseYear: new Date().getFullYear(),
    category: '',
    genres: [] as string[],
    personalRating: 0,
    personalReview: '',
    isFavorite: false,
    language: 'English',
    developer: '',
    publisher: '',
    tags: [] as string[],
    collections: [] as string[],
  });

  const gameItems = items.filter(item => item.type === 'game');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Form validation
    if (!formData.title || formData.title.trim() === '') {
      alert('Please enter a game name.');
      return;
    }

    if (!formData.description || formData.description.trim() === '') {
      alert('Please enter a description.');
      return;
    }

    // Check for duplicates
    if (!editingItem) {
      const duplicate = gameItems.find(
        existingItem => existingItem.title.toLowerCase() === formData.title.toLowerCase() && existingItem.type === 'game'
      );

      if (duplicate) {
        alert(`A game with the title "${formData.title}" already exists in your catalog.`);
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
          type: 'game',
          status: 'completed',
          watchHistory: [],
        });
      }
      resetForm();
    } catch (error) {
      console.error('Failed to save game item:', error);
      alert('Failed to save game item. Please try again.');
    }
  };

  const handleEdit = (item: any) => {
    setEditingItem(item.id);
    setFormData({
      title: item.title,
      description: item.description || '',
      poster: item.poster || '',
      banner: item.banner || '',
      releaseYear: item.releaseYear || new Date().getFullYear(),
      category: item.category || '',
      genres: item.genres || [],
      personalRating: item.personalRating || 0,
      personalReview: item.personalReview || '',
      isFavorite: item.isFavorite || false,
      language: item.language || 'English',
      developer: item.developer || '',
      publisher: item.publisher || '',
      tags: item.tags || [],
      collections: item.collections || [],
    });
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this game item?')) {
      try {
        await deleteItem(id);
      } catch (error) {
        alert('Failed to delete game item');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      poster: '',
      banner: '',
      releaseYear: new Date().getFullYear(),
      category: '',
      genres: [],
      personalRating: 0,
      personalReview: '',
      isFavorite: false,
      language: 'English',
      developer: '',
      publisher: '',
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
          .games-grid {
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
            Games Management
          </h1>
          <button
            onClick={() => setIsAdding(true)}
            style={{
              padding: '12px 24px',
              backgroundColor: '#8b5cf6',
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
            Add Game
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
            {editingItem ? 'Edit Game' : 'Add New Game'}
          </h2>
          <form onSubmit={handleSubmit}>
            <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', color: '#9ca3af', marginBottom: '8px', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>
                  Game Name *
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
              <div>
                <label style={{ display: 'block', color: '#9ca3af', marginBottom: '8px', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>
                  Developer
                </label>
                <input
                  type="text"
                  value={formData.developer}
                  onChange={(e) => setFormData({ ...formData, developer: e.target.value })}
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
                  Publisher
                </label>
                <input
                  type="text"
                  value={formData.publisher}
                  onChange={(e) => setFormData({ ...formData, publisher: e.target.value })}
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
                Profile Pic URL (Cover Art)
              </label>
              <input
                type="text"
                value={formData.poster}
                onChange={(e) => setFormData({ ...formData, poster: e.target.value })}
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
                Background Pic URL (Banner)
              </label>
              <input
                type="text"
                value={formData.banner}
                onChange={(e) => setFormData({ ...formData, banner: e.target.value })}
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
                  backgroundColor: '#8b5cf6',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: '600',
                  fontSize: '14px',
                  fontFamily: 'Inter, sans-serif',
                  cursor: 'pointer',
                }}
              >
                {editingItem ? 'Update' : 'Add Game'}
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
        {gameItems.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#9ca3af' }}>
            <Gamepad2 size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
            <p style={{ fontSize: '16px', fontFamily: 'Inter, sans-serif' }}>No games yet</p>
            <p style={{ fontSize: '14px', marginTop: '8px', fontFamily: 'Inter, sans-serif' }}>Click "Add Game" to add your first game</p>
          </div>
        ) : (
          <div className="games-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
            {gameItems.map((item) => (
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
                {item.poster && (
                  <img
                    src={item.poster}
                    alt={item.title}
                    style={{ width: '100%', height: '160px', objectFit: 'cover' }}
                  />
                )}
                <div style={{ padding: '16px' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#ffffff', marginBottom: '4px', fontFamily: 'Inter, sans-serif' }}>
                    {item.title}
                  </h3>
                  <p style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '12px', fontFamily: 'Inter, sans-serif' }}>
                    {item.releaseYear}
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
