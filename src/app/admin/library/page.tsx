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
    poster: '',
    banner: '',
  });
  const [isUploadingPoster, setIsUploadingPoster] = useState(false);
  const [isUploadingBanner, setIsUploadingBanner] = useState(false);
  const [posterPreview, setPosterPreview] = useState('');
  const [bannerPreview, setBannerPreview] = useState('');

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
      poster: item.poster || '',
      banner: item.banner || '',
    });
    setPosterPreview(item.poster || '');
    setBannerPreview(item.banner || '');
  };

  const handleSaveEdit = async () => {
    if (!editingItem) return;

    // Form validation
    if (!editForm.title || editForm.title.trim() === '') {
      alert('Please enter a title.');
      return;
    }

    // Check for duplicates (excluding current item being edited)
    const currentItem = items.find(item => item.id === editingItem);
    const duplicate = items.find(
      existingItem =>
        existingItem.id !== editingItem &&
        existingItem.title.toLowerCase() === editForm.title.toLowerCase() &&
        existingItem.type === currentItem?.type
    );

    if (duplicate) {
      alert(`An item with the title "${editForm.title}" of type "${currentItem?.type}" already exists in your catalog.`);
      return;
    }

    try {
      await updateItem(editingItem, {
        title: editForm.title,
        description: editForm.description,
        releaseYear: editForm.releaseYear,
        genres: editForm.genres,
        personalRating: editForm.personalRating,
        personalReview: editForm.personalReview,
        status: editForm.status,
        poster: editForm.poster,
        banner: editForm.banner,
      });
      setEditingItem(null);
    } catch (error) {
      console.error('Failed to update item:', error);
      alert('Failed to update item. Please try again.');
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
      poster: '',
      banner: '',
    });
    setPosterPreview('');
    setBannerPreview('');
  };

  const handlePosterUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingPoster(true);
    try {
      const formDataUpload = new FormData();
      formDataUpload.append('file', file);
      formDataUpload.append('type', 'poster');

      const response = await fetch('/api/admin/upload-image', {
        method: 'POST',
        body: formDataUpload,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Upload failed');
      }

      const data = await response.json();

      if (data.success && data.url) {
        setEditForm({ ...editForm, poster: data.url });
        setPosterPreview(data.url);
      } else {
        throw new Error(data.error || 'Invalid response');
      }
    } catch (error) {
      console.error('Failed to upload poster:', error);
      alert('Failed to upload poster: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setIsUploadingPoster(false);
    }
  };

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingBanner(true);
    try {
      const formDataUpload = new FormData();
      formDataUpload.append('file', file);
      formDataUpload.append('type', 'banner');

      const response = await fetch('/api/admin/upload-image', {
        method: 'POST',
        body: formDataUpload,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Upload failed');
      }

      const data = await response.json();

      if (data.success && data.url) {
        setEditForm({ ...editForm, banner: data.url });
        setBannerPreview(data.url);
      } else {
        throw new Error(data.error || 'Invalid response');
      }
    } catch (error) {
      console.error('Failed to upload banner:', error);
      alert('Failed to upload banner: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setIsUploadingBanner(false);
    }
  };

  if (isLoading) {
    return <div style={{ padding: '24px', color: '#9ca3af' }}>Loading...</div>;
  }

  if (error) {
    return <div style={{ padding: '24px', color: '#ef4444' }}>Error: {error}</div>;
  }

  return (
    <>
      <style jsx>{`
        @media (max-width: 768px) {
          .library-grid {
            grid-template-columns: 1fr !important;
          }
          .edit-form-grid {
            grid-template-columns: 1fr !important;
          }
          .image-upload-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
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
        <div className="library-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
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

              <div className="edit-form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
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

              <div className="image-upload-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600', fontFamily: 'Inter, sans-serif' }}>
                    Poster
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePosterUpload}
                    disabled={isUploadingPoster}
                    style={{
                      width: '100%',
                      padding: '12px',
                      backgroundColor: '#262626',
                      border: '1px solid #333333',
                      color: '#ffffff',
                      borderRadius: '8px',
                      outline: 'none',
                      cursor: isUploadingPoster ? 'not-allowed' : 'pointer',
                      fontSize: '14px',
                      fontFamily: 'Inter, sans-serif',
                    }}
                  />
                  {isUploadingPoster && <div style={{ color: '#a3a3a3', marginTop: '8px', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>Uploading...</div>}
                  {posterPreview && (
                    <img
                      src={posterPreview}
                      alt="Poster preview"
                      style={{
                        width: '100%',
                        maxHeight: '200px',
                        objectFit: 'cover',
                        borderRadius: '8px',
                        marginTop: '8px',
                        border: '1px solid #333333',
                      }}
                    />
                  )}
                  <input
                    type="text"
                    value={editForm.poster}
                    onChange={(e) => setEditForm({ ...editForm, poster: e.target.value })}
                    placeholder="Or paste image URL"
                    style={{
                      width: '100%',
                      padding: '12px',
                      backgroundColor: '#262626',
                      border: '1px solid #333333',
                      color: '#ffffff',
                      borderRadius: '8px',
                      outline: 'none',
                      marginTop: posterPreview ? '8px' : '0',
                      fontSize: '14px',
                      fontFamily: 'Inter, sans-serif',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600', fontFamily: 'Inter, sans-serif' }}>
                    Banner
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleBannerUpload}
                    disabled={isUploadingBanner}
                    style={{
                      width: '100%',
                      padding: '12px',
                      backgroundColor: '#262626',
                      border: '1px solid #333333',
                      color: '#ffffff',
                      borderRadius: '8px',
                      outline: 'none',
                      cursor: isUploadingBanner ? 'not-allowed' : 'pointer',
                      fontSize: '14px',
                      fontFamily: 'Inter, sans-serif',
                    }}
                  />
                  {isUploadingBanner && <div style={{ color: '#a3a3a3', marginTop: '8px', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>Uploading...</div>}
                  {bannerPreview && (
                    <img
                      src={bannerPreview}
                      alt="Banner preview"
                      style={{
                        width: '100%',
                        maxHeight: '200px',
                        objectFit: 'cover',
                        borderRadius: '8px',
                        marginTop: '8px',
                        border: '1px solid #333333',
                      }}
                    />
                  )}
                  <input
                    type="text"
                    value={editForm.banner}
                    onChange={(e) => setEditForm({ ...editForm, banner: e.target.value })}
                    placeholder="Or paste image URL"
                    style={{
                      width: '100%',
                      padding: '12px',
                      backgroundColor: '#262626',
                      border: '1px solid #333333',
                      color: '#ffffff',
                      borderRadius: '8px',
                      outline: 'none',
                      marginTop: bannerPreview ? '8px' : '0',
                      fontSize: '14px',
                      fontFamily: 'Inter, sans-serif',
                    }}
                  />
                </div>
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
    </>
  );
}
