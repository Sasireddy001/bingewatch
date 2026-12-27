'use client';

import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { FolderPlus, Folder, Trash2, Edit2, X } from 'lucide-react';
import { useState } from 'react';
import { Collection } from '@/types/media';

export function CollectionsManager() {
  const { collections, addCollection, updateCollection, deleteCollection, items } = useMediaStoreV2();
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    color: '#8b5cf6',
  });

  const colors = [
    '#8b5cf6', // purple
    '#ec4899', // pink
    '#3b82f6', // blue
    '#10b981', // green
    '#f59e0b', // amber
    '#ef4444', // red
    '#6366f1', // indigo
    '#14b8a6', // teal
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateCollection(editingId, formData);
      setEditingId(null);
    } else {
      addCollection(formData);
    }
    setFormData({ name: '', description: '', color: '#8b5cf6' });
    setIsOpen(false);
  };

  const handleEdit = (collection: Collection) => {
    setFormData({
      name: collection.name,
      description: collection.description || '',
      color: collection.color,
    });
    setEditingId(collection.id);
    setIsOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this collection? Items will be removed from this collection.')) {
      deleteCollection(id);
    }
  };

  const getCollectionItemCount = (collectionId: string) => {
    return items.filter((item) => item.collections.includes(collectionId)).length;
  };

  return (
    <div style={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '16px', padding: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#fafafa', fontFamily: 'Inter, sans-serif', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Folder style={{ width: '24px', height: '24px', color: '#a855f7' }} />
          Collections
        </h2>
        <button
          onClick={() => {
            setFormData({ name: '', description: '', color: '#8b5cf6' });
            setEditingId(null);
            setIsOpen(true);
          }}
          style={{
            padding: '12px 24px',
            borderRadius: '9999px',
            background: 'linear-gradient(135deg, #a855f7 0%, #ec4899 100%)',
            color: '#ffffff',
            fontWeight: '600',
            fontSize: '14px',
            fontFamily: 'Inter, sans-serif',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            transition: 'opacity 0.2s',
            height: '44px',
            flexShrink: 0
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.opacity = '0.9';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.opacity = '1';
          }}
        >
          <FolderPlus style={{ width: '16px', height: '16px' }} />
          New Collection
        </button>
      </div>

      {collections.length === 0 ? (
        <p style={{ color: '#9ca3af', fontSize: '14px', textAlign: 'center', padding: '32px 0', fontFamily: 'Inter, sans-serif' }}>No collections yet</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
          {collections.map((collection) => (
            <div
              key={collection.id}
              style={{
                position: 'relative',
                padding: '16px',
                borderRadius: '12px',
                border: `2px solid ${collection.color}`,
                transition: 'all 0.2s',
                backgroundColor: `${collection.color}10`
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.02)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div
                    style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: collection.color }}
                  />
                  <h3 style={{ fontWeight: 'bold', color: '#fafafa', fontSize: '16px', fontFamily: 'Inter, sans-serif' }}>{collection.name}</h3>
                </div>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <button
                    onClick={() => handleEdit(collection)}
                    style={{
                      padding: '8px',
                      borderRadius: '8px',
                      backgroundColor: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      transition: 'backgroundColor 0.2s',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    <Edit2 style={{ width: '16px', height: '16px', color: '#9ca3af' }} />
                  </button>
                  <button
                    onClick={() => handleDelete(collection.id)}
                    style={{
                      padding: '8px',
                      borderRadius: '8px',
                      backgroundColor: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      transition: 'backgroundColor 0.2s',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    <Trash2 style={{ width: '16px', height: '16px', color: '#9ca3af' }} />
                  </button>
                </div>
              </div>
              {collection.description && (
                <p style={{ color: '#9ca3af', fontSize: '14px', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>{collection.description}</p>
              )}
              <p style={{ color: '#6b7280', fontSize: '12px', fontFamily: 'Inter, sans-serif' }}>{getCollectionItemCount(collection.id)} items</p>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {isOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', backgroundColor: 'rgba(0, 0, 0, 0.8)', backdropFilter: 'blur(4px)', overflowY: 'auto' }}>
          <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.02)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '16px', padding: '24px', maxWidth: '32rem', width: '100%', margin: '16px 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', gap: '16px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: '#fafafa', fontFamily: 'Inter, sans-serif' }}>
                {editingId ? 'Edit Collection' : 'New Collection'}
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                style={{ color: '#9ca3af', backgroundColor: 'transparent', border: 'none', cursor: 'pointer', transition: 'color 0.2s', padding: '8px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#fafafa';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = '#9ca3af';
                }}
              >
                <X style={{ width: '24px', height: '24px' }} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none' }}
                  placeholder="Collection name..."
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none', resize: 'vertical' }}
                  placeholder="Optional description..."
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Color</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {colors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setFormData({ ...formData, color })}
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        border: 'none',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        backgroundColor: color,
                        ...(formData.color === color ? { boxShadow: '0 0 0 2px white, 0 0 0 4px black' } : {})
                      }}
                    />
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px' }}>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  style={{
                    flex: 1,
                    padding: '12px 24px',
                    borderRadius: '8px',
                    backgroundColor: '#374151',
                    color: '#fafafa',
                    fontWeight: '600',
                    fontSize: '14px',
                    fontFamily: 'Inter, sans-serif',
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'backgroundColor 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#4b5563';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#374151';
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    flex: 1,
                    padding: '12px 24px',
                    borderRadius: '8px',
                    background: 'linear-gradient(135deg, #a855f7 0%, #ec4899 100%)',
                    color: '#ffffff',
                    fontWeight: '600',
                    fontSize: '14px',
                    fontFamily: 'Inter, sans-serif',
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'opacity 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.opacity = '0.9';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.opacity = '1';
                  }}
                >
                  {editingId ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
