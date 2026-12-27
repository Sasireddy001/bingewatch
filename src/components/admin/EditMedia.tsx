'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, Search, Film, Tv, Gamepad2, Music, Star, Heart } from 'lucide-react';
import { MediaItem, MediaType, MediaStatus } from '@/types/media';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';

interface EditMediaProps {
  onCancel: () => void;
}

export default function EditMedia({ onCancel }: EditMediaProps) {
  const { items, updateItem } = useMediaStoreV2();
  const [step, setStep] = useState<'select' | 'edit'>('select');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<MediaItem | null>(null);
  const [formData, setFormData] = useState<Partial<MediaItem>>({});

  const categories: Record<MediaType, string[]> = {
    movie: ['Action', 'Thriller', 'Crime', 'Drama', 'Mystery', 'Sci-Fi', 'Horror', 'Fantasy', 'Animation', 'Comedy'],
    anime: ['Shonen', 'Seinen', 'Isekai', 'Romance', 'Slice of Life', 'Sports', 'Psychological', 'Adventure', 'Fantasy'],
    series: ['Crime', 'Thriller', 'Drama', 'Sci-Fi', 'Fantasy', 'Comedy', 'Documentary'],
    game: ['RPG', 'Action', 'Adventure', 'Open World', 'FPS', 'Strategy', 'Racing', 'Survival', 'Horror', 'Indie'],
    music: ['Rock', 'Pop', 'Hip-Hop', 'Electronic', 'Classical', 'Jazz', 'R&B', 'Country', 'Indie', 'Metal'],
  };

  const filteredItems = items.filter(item =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (item.genres && item.genres.some(g => g.toLowerCase().includes(searchQuery.toLowerCase())))
  );

  const handleSelectItem = (item: MediaItem) => {
    setSelectedItem(item);
    setFormData({
      title: item.title,
      description: item.description,
      type: item.type,
      category: item.category,
      genres: item.genres || [],
      poster: item.poster,
      banner: item.banner,
      releaseYear: item.releaseYear,
      status: item.status,
      personalRating: item.personalRating,
      personalReview: item.personalReview,
      isFavorite: item.isFavorite,
      language: item.language,
      runtime: item.runtime,
      platform: item.platform,
      tags: item.tags || [],
      collections: item.collections || [],
      whyItMattered: item.whyItMattered,
    });
    setStep('edit');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    try {
      updateItem(selectedItem.id, formData);
      onCancel();
      alert('Successfully updated item!');
    } catch (error) {
      if (error instanceof Error) {
        alert(error.message);
      } else {
        alert('Failed to update item. Please try again.');
      }
    }
  };

  const handleGenreToggle = (genre: string) => {
    const currentGenres = formData.genres || [];
    if (currentGenres.includes(genre)) {
      setFormData({ ...formData, genres: currentGenres.filter(g => g !== genre) });
    } else {
      setFormData({ ...formData, genres: [...currentGenres, genre] });
    }
  };

  const handleTagToggle = (tag: string) => {
    const currentTags = formData.tags || [];
    if (currentTags.includes(tag)) {
      setFormData({ ...formData, tags: currentTags.filter(t => t !== tag) });
    } else {
      setFormData({ ...formData, tags: [...currentTags, tag] });
    }
  };

  const handleCollectionToggle = (collection: string) => {
    const currentCollections = formData.collections || [];
    if (currentCollections.includes(collection)) {
      setFormData({ ...formData, collections: currentCollections.filter(c => c !== collection) });
    } else {
      setFormData({ ...formData, collections: [...currentCollections, collection] });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', backgroundColor: 'rgba(0, 0, 0, 0.8)', backdropFilter: 'blur(4px)', overflowY: 'auto' }}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        style={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '24px', padding: '32px', maxWidth: '56rem', width: '100%', margin: '32px 0', maxHeight: '90vh', overflowY: 'auto' }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#fafafa', fontFamily: 'Inter, sans-serif' }}>
            {step === 'select' ? 'Select Item to Edit' : 'Edit Item'}
          </h2>
          <button
            onClick={onCancel}
            style={{ color: '#9ca3af', backgroundColor: 'transparent', border: 'none', cursor: 'pointer', transition: 'color 0.2s' }}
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

        {step === 'select' && (
          <div>
            {/* Search */}
            <div style={{ marginBottom: '24px' }}>
              <div style={{ position: 'relative' }}>
                <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#737373', width: '20px', height: '20px' }} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search items..."
                  style={{ width: '100%', padding: '12px 12px 12px 44px', borderRadius: '8px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none' }}
                />
              </div>
            </div>

            {/* Items List */}
            <div style={{ maxHeight: '400px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {filteredItems.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '32px', color: '#737373' }}>
                  No items found
                </div>
              ) : (
                filteredItems.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => handleSelectItem(item)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '12px',
                      borderRadius: '8px',
                      backgroundColor: '#262626',
                      border: '1px solid #404040',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = '#a855f7';
                      e.currentTarget.style.backgroundColor = '#2d2d2d';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = '#404040';
                      e.currentTarget.style.backgroundColor = '#262626';
                    }}
                  >
                    {item.poster && (
                      <img src={item.poster} alt={item.title} style={{ width: '48px', height: '72px', objectFit: 'cover', borderRadius: '4px' }} />
                    )}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h3 style={{ fontSize: '14px', fontWeight: '600', color: '#fafafa', fontFamily: 'Inter, sans-serif', marginBottom: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.title}
                      </h3>
                      <p style={{ fontSize: '12px', color: '#9ca3af', fontFamily: 'Inter, sans-serif' }}>
                        {item.type} • {item.releaseYear}
                      </p>
                    </div>
                    {item.isFavorite && <Heart style={{ width: '16px', height: '16px', color: '#ec4899', fill: '#ec4899' }} />}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {step === 'edit' && selectedItem && (
          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <button
              type="button"
              onClick={() => setStep('select')}
              style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: '8px', color: '#9ca3af', backgroundColor: 'transparent', border: 'none', cursor: 'pointer', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}
            >
              <X style={{ width: '16px', height: '16px' }} />
              Back to selection
            </button>

            {/* Basic Info */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#d1d5db', marginBottom: '6px', fontFamily: 'Inter, sans-serif' }}>Title</label>
                <input
                  type="text"
                  value={formData.title || ''}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#d1d5db', marginBottom: '6px', fontFamily: 'Inter, sans-serif' }}>Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as MediaType })}
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none', cursor: 'pointer' }}
                >
                  <option value="movie">Movie</option>
                  <option value="anime">Anime</option>
                  <option value="series">Series</option>
                  <option value="game">Game</option>
                  <option value="music">Music</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#d1d5db', marginBottom: '6px', fontFamily: 'Inter, sans-serif' }}>Category</label>
                <select
                  value={formData.category || ''}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none', cursor: 'pointer' }}
                >
                  <option value="">Select category...</option>
                  {formData.type && categories[formData.type]?.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#d1d5db', marginBottom: '6px', fontFamily: 'Inter, sans-serif' }}>Release Year</label>
                <input
                  type="number"
                  value={formData.releaseYear || ''}
                  onChange={(e) => setFormData({ ...formData, releaseYear: parseInt(e.target.value) || undefined })}
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#d1d5db', marginBottom: '6px', fontFamily: 'Inter, sans-serif' }}>Language</label>
                <input
                  type="text"
                  value={formData.language || ''}
                  onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                  placeholder="e.g., English, Japanese"
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#d1d5db', marginBottom: '6px', fontFamily: 'Inter, sans-serif' }}>Status</label>
                <select
                  value={formData.status || 'planned'}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as MediaStatus })}
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none', cursor: 'pointer' }}
                >
                  <option value="watching">Watching</option>
                  <option value="playing">Playing</option>
                  <option value="completed">Completed</option>
                  <option value="planned">Planned</option>
                  <option value="dropped">Dropped</option>
                </select>
              </div>
            </div>

            {/* Images */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#d1d5db', marginBottom: '6px', fontFamily: 'Inter, sans-serif' }}>Poster URL</label>
                <input
                  type="text"
                  value={formData.poster || ''}
                  onChange={(e) => setFormData({ ...formData, poster: e.target.value })}
                  placeholder="https://..."
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#d1d5db', marginBottom: '6px', fontFamily: 'Inter, sans-serif' }}>Banner URL</label>
                <input
                  type="text"
                  value={formData.banner || ''}
                  onChange={(e) => setFormData({ ...formData, banner: e.target.value })}
                  placeholder="https://..."
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none' }}
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#d1d5db', marginBottom: '6px', fontFamily: 'Inter, sans-serif' }}>Description</label>
              <textarea
                value={formData.description || ''}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                style={{ width: '100%', padding: '10px', borderRadius: '6px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none', resize: 'vertical' }}
              />
            </div>

            {/* Rating */}
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#d1d5db', marginBottom: '6px', fontFamily: 'Inter, sans-serif' }}>Personal Rating (0-10)</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <input
                  type="range"
                  min="0"
                  max="10"
                  step="0.1"
                  value={formData.personalRating || 0}
                  onChange={(e) => setFormData({ ...formData, personalRating: parseFloat(e.target.value) })}
                  style={{ flex: 1 }}
                />
                <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#fafafa', fontFamily: 'Inter, sans-serif', minWidth: '50px' }}>
                  {formData.personalRating || 0}
                </span>
              </div>
            </div>

            {/* Genres */}
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#d1d5db', marginBottom: '6px', fontFamily: 'Inter, sans-serif' }}>Genres</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {formData.type && categories[formData.type]?.map((genre) => (
                  <button
                    key={genre}
                    type="button"
                    onClick={() => handleGenreToggle(genre)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '9999px',
                      backgroundColor: (formData.genres || []).includes(genre) ? '#a855f7' : '#262626',
                      color: '#fafafa',
                      fontSize: '12px',
                      fontFamily: 'Inter, sans-serif',
                      border: 'none',
                      cursor: 'pointer',
                      transition: 'background-color 0.2s'
                    }}
                  >
                    {genre}
                  </button>
                ))}
              </div>
            </div>

            {/* Tags */}
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#d1d5db', marginBottom: '6px', fontFamily: 'Inter, sans-serif' }}>Tags (comma-separated)</label>
              <input
                type="text"
                value={(formData.tags || []).join(', ')}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean) })}
                placeholder="e.g., Action, Sci-Fi, Classic"
                style={{ width: '100%', padding: '10px', borderRadius: '6px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none' }}
              />
            </div>

            {/* Collections */}
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#d1d5db', marginBottom: '6px', fontFamily: 'Inter, sans-serif' }}>Collections</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {['Masterpieces', 'Mind-Blowing Stories', 'Peak Fiction', 'Epic Fantasy', 'Must Watch', 'Hidden Gems'].map((collection) => (
                  <button
                    key={collection}
                    type="button"
                    onClick={() => handleCollectionToggle(collection)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '9999px',
                      backgroundColor: (formData.collections || []).includes(collection) ? '#ec4899' : '#262626',
                      color: '#fafafa',
                      fontSize: '12px',
                      fontFamily: 'Inter, sans-serif',
                      border: 'none',
                      cursor: 'pointer',
                      transition: 'background-color 0.2s'
                    }}
                  >
                    {collection}
                  </button>
                ))}
              </div>
            </div>

            {/* Why It Mattered */}
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#d1d5db', marginBottom: '6px', fontFamily: 'Inter, sans-serif' }}>Why It Mattered</label>
              <textarea
                value={formData.whyItMattered || ''}
                onChange={(e) => setFormData({ ...formData, whyItMattered: e.target.value })}
                rows={2}
                placeholder="Why is this item meaningful to you?"
                style={{ width: '100%', padding: '10px', borderRadius: '6px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none', resize: 'vertical' }}
              />
            </div>

            {/* Favorite Toggle */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, isFavorite: !formData.isFavorite })}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 20px',
                  borderRadius: '8px',
                  backgroundColor: formData.isFavorite ? 'rgba(236, 72, 153, 0.2)' : '#262626',
                  border: formData.isFavorite ? '1px solid #ec4899' : '1px solid #404040',
                  color: '#fafafa',
                  fontSize: '14px',
                  fontFamily: 'Inter, sans-serif',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                <Heart style={{ width: '18px', height: '18px', fill: formData.isFavorite ? 'currentColor' : 'none' }} />
                {formData.isFavorite ? 'Favorited' : 'Add to Favorites'}
              </button>
            </div>

            {/* Submit */}
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', paddingTop: '16px', borderTop: '1px solid #404040' }}>
              <button
                type="button"
                onClick={onCancel}
                style={{
                  padding: '12px 24px',
                  borderRadius: '8px',
                  backgroundColor: '#262626',
                  border: '1px solid #404040',
                  color: '#fafafa',
                  fontSize: '14px',
                  fontFamily: 'Inter, sans-serif',
                  cursor: 'pointer',
                  transition: 'background-color 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#2d2d2d';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#262626';
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                style={{
                  padding: '12px 24px',
                  borderRadius: '8px',
                  backgroundColor: '#a855f7',
                  border: 'none',
                  color: '#ffffff',
                  fontSize: '14px',
                  fontWeight: '600',
                  fontFamily: 'Inter, sans-serif',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  transition: 'opacity 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.opacity = '0.9';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.opacity = '1';
                }}
              >
                <Save style={{ width: '18px', height: '18px' }} />
                Save Changes
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </motion.div>
  );
}
