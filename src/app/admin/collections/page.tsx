'use client';

import { useState } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { Folder, Plus, Edit, Trash2, X, Loader2 } from 'lucide-react';
import { Collection } from '@/types/media';

export default function CollectionsManagement() {
  const { collections, addCollection, updateCollection, deleteCollection, items } = useMediaStoreV2();
  const [isEditing, setIsEditing] = useState(false);
  const [editingCollection, setEditingCollection] = useState<Collection | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    color: '#8b5cf6',
    icon: '📁',
  });

  const handleEdit = (collection: Collection) => {
    setEditingCollection(collection);
    setFormData({
      name: collection.name,
      description: collection.description || '',
      color: collection.color,
      icon: collection.icon || '📁',
    });
    setIsEditing(true);
  };

  const handleAdd = () => {
    setEditingCollection(null);
    setFormData({
      name: '',
      description: '',
      color: '#8b5cf6',
      icon: '📁',
    });
    setIsEditing(true);
  };

  const handleSave = async () => {
    try {
      if (editingCollection) {
        await updateCollection(editingCollection.id, formData);
      } else {
        await addCollection(formData);
      }
      setIsEditing(false);
      setEditingCollection(null);
    } catch (error) {
      alert('Failed to save collection');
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

  const colors = [
    '#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#06b6d4', '#6366f1',
  ];

  const icons = ['📁', '⭐', '❤️', '🎬', '🎮', '🎵', '📚', '🔥', '💎', '🏆', '🎭', '🎨'];

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <div>
          <h1 style={{
            fontSize: 'clamp(24px, 4vw, 32px)',
            fontWeight: 'bold',
            color: '#ffffff',
            marginBottom: '8px',
          }}>
            Collections
          </h1>
          <p style={{ color: '#9ca3af', margin: 0 }}>
            Manage your collections
          </p>
        </div>
        <button
          onClick={handleAdd}
          style={{
            backgroundColor: '#10b981',
            color: '#ffffff',
            border: 'none',
            padding: '12px 24px',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <Plus style={{ width: '16px', height: '16px' }} />
          Add Collection
        </button>
      </div>

      {/* Edit Form Modal */}
      {isEditing && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
        }}>
          <div style={{
            backgroundColor: '#171717',
            border: '1px solid #262626',
            borderRadius: '12px',
            padding: '24px',
            width: '100%',
            maxWidth: '500px',
            maxHeight: '90vh',
            overflowY: 'auto',
          }}>
            <h2 style={{
              fontSize: '20px',
              fontWeight: 'bold',
              color: '#ffffff',
              marginBottom: '16px',
            }}>
              {editingCollection ? 'Edit Collection' : 'Add Collection'}
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600' }}>
                  Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Collection name"
                  required
                  style={{
                    width: '100%',
                    backgroundColor: '#262626',
                    border: '1px solid #333333',
                    color: '#ffffff',
                    padding: '12px',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600' }}>
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  placeholder="Optional description..."
                  style={{
                    width: '100%',
                    backgroundColor: '#262626',
                    border: '1px solid #333333',
                    color: '#ffffff',
                    padding: '12px',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none',
                    resize: 'vertical',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600' }}>
                  Color
                </label>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {colors.map(color => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setFormData({ ...formData, color })}
                      style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '8px',
                        backgroundColor: color,
                        border: formData.color === color ? '3px solid #ffffff' : '2px solid #1e293b',
                        cursor: 'pointer',
                      }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600' }}>
                  Icon
                </label>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {icons.map(icon => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => setFormData({ ...formData, icon })}
                      style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '8px',
                        backgroundColor: formData.icon === icon ? '#1e293b' : '#0f172a',
                        border: formData.icon === icon ? '2px solid #10b981' : '1px solid #1e293b',
                        cursor: 'pointer',
                        fontSize: '20px',
                      }}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                <button
                  onClick={handleSave}
                  disabled={!formData.name}
                  style={{
                    backgroundColor: formData.name ? '#10b981' : '#1e293b',
                    color: '#ffffff',
                    border: 'none',
                    padding: '12px 24px',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: formData.name ? 'pointer' : 'not-allowed',
                    flex: 1,
                  }}
                >
                  Save
                </button>
                <button
                  onClick={() => setIsEditing(false)}
                  style={{
                    backgroundColor: '#1e293b',
                    color: '#ffffff',
                    border: '1px solid #334155',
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

      {/* Collections Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
        gap: '16px',
      }}>
        {collections.map((collection) => (
          <div
            key={collection.id}
            style={{
              backgroundColor: '#171717',
              border: '1px solid #262626',
              borderRadius: '12px',
              padding: '20px',
              position: 'relative',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '10px',
                backgroundColor: `${collection.color}20`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '24px',
              }}>
                {collection.icon || '📁'}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '18px', fontWeight: '600', color: '#ffffff', marginBottom: '4px' }}>
                  {collection.name}
                </div>
                <div style={{ fontSize: '14px', color: '#9ca3af' }}>
                  {getCollectionItemCount(collection.id)} items
                </div>
              </div>
            </div>

            {collection.description && (
              <div style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '12px' }}>
                {collection.description}
              </div>
            )}

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => handleEdit(collection)}
                style={{
                  flex: 1,
                  backgroundColor: '#262626',
                  border: '1px solid #333333',
                  color: '#ffffff',
                  padding: '8px',
                  borderRadius: '6px',
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Edit
              </button>
              <button
                onClick={() => handleDelete(collection.id)}
                style={{
                  backgroundColor: '#1e293b',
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
        ))}
      </div>
    </div>
  );
}
