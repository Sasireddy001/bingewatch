'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { MediaItem, MediaType, MediaStatus } from '@/types/media';
import { Save, X, Loader2, Search, RefreshCw } from 'lucide-react';

export default function EditItem() {
  const params = useParams();
  const router = useRouter();
  const { items, updateItem, isLoading } = useMediaStoreV2();
  const [item, setItem] = useState<MediaItem | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [originalItem, setOriginalItem] = useState<MediaItem | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    genres: [] as string[],
    poster: '',
    banner: '',
    releaseYear: 0,
    status: 'planned' as MediaStatus,
    personalRating: 0,
    personalReview: '',
    whyItMattered: '',
    isFavorite: false,
    language: '',
    runtime: 0,
    tags: [] as string[],
    collections: [] as string[],
  });

  const categories: Record<MediaType, string[]> = {
    movie: ['Action', 'Thriller', 'Crime', 'Drama', 'Mystery', 'Sci-Fi', 'Horror', 'Fantasy', 'Animation', 'Comedy'],
    anime: ['Shonen', 'Seinen', 'Isekai', 'Romance', 'Slice of Life', 'Sports', 'Psychological', 'Adventure', 'Fantasy'],
    series: ['Crime', 'Thriller', 'Drama', 'Sci-Fi', 'Fantasy', 'Comedy', 'Documentary'],
    game: ['RPG', 'Action', 'Adventure', 'Open World', 'FPS', 'Strategy', 'Racing', 'Survival', 'Horror', 'Indie'],
    music: ['Rock', 'Pop', 'Hip-Hop', 'Electronic', 'Classical', 'Jazz', 'R&B', 'Country', 'Indie', 'Metal'],
  };

  useEffect(() => {
    const foundItem = items.find(i => i.id === params.id);
    if (foundItem) {
      setItem(foundItem);
      setOriginalItem(foundItem);
      setFormData({
        title: foundItem.title,
        description: foundItem.description,
        category: foundItem.category,
        genres: foundItem.genres,
        poster: foundItem.poster,
        banner: foundItem.banner,
        releaseYear: foundItem.releaseYear,
        status: foundItem.status,
        personalRating: foundItem.personalRating || 0,
        personalReview: foundItem.personalReview || '',
        whyItMattered: foundItem.whyItMattered || '',
        isFavorite: foundItem.isFavorite,
        language: foundItem.language || '',
        runtime: foundItem.runtime || 0,
        tags: foundItem.tags,
        collections: foundItem.collections,
      });
    }
  }, [params.id, items]);

  useEffect(() => {
    if (originalItem) {
      const changed = 
        formData.title !== originalItem.title ||
        formData.description !== originalItem.description ||
        formData.category !== originalItem.category ||
        JSON.stringify(formData.genres) !== JSON.stringify(originalItem.genres) ||
        formData.poster !== originalItem.poster ||
        formData.banner !== originalItem.banner ||
        formData.releaseYear !== originalItem.releaseYear ||
        formData.status !== originalItem.status ||
        formData.personalRating !== (originalItem.personalRating || 0) ||
        formData.personalReview !== (originalItem.personalReview || '') ||
        formData.whyItMattered !== (originalItem.whyItMattered || '') ||
        formData.isFavorite !== originalItem.isFavorite ||
        formData.language !== (originalItem.language || '') ||
        formData.runtime !== (originalItem.runtime || 0) ||
        JSON.stringify(formData.tags) !== JSON.stringify(originalItem.tags) ||
        JSON.stringify(formData.collections) !== JSON.stringify(originalItem.collections);
      
      setHasChanges(changed);
    }
  }, [formData, originalItem]);

  const handleSave = async () => {
    if (!item) return;

    setIsSaving(true);
    try {
      await updateItem(item.id, {
        ...formData,
        updatedAt: new Date(),
      });
      setHasChanges(false);
      setOriginalItem({ ...item, ...formData, updatedAt: new Date() });
      alert('Changes saved successfully!');
    } catch (error) {
      alert('Failed to save changes. Please try again.');
      console.error('Save error:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleGenreToggle = (genre: string) => {
    setFormData(prev => ({
      ...prev,
      genres: prev.genres.includes(genre)
        ? prev.genres.filter(g => g !== genre)
        : [...prev.genres, genre],
    }));
  };

  const handleCancel = () => {
    if (hasChanges) {
      if (confirm('You have unsaved changes. Are you sure you want to cancel?')) {
        router.back();
      }
    } else {
      router.back();
    }
  };

  if (!item) {
    return (
      <div style={{ padding: '24px', color: '#9ca3af' }}>
        Item not found
      </div>
    );
  }

  return (
    <div style={{ padding: '24px', maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <div>
          <h1 style={{
            fontSize: 'clamp(24px, 4vw, 32px)',
            fontWeight: 'bold',
            color: '#ffffff',
            marginBottom: '8px',
          }}>
            Edit Item
          </h1>
          <p style={{ color: '#9ca3af', margin: 0 }}>
            {item.title}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => window.location.reload()}
            style={{
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              color: '#ffffff',
              padding: '8px',
              borderRadius: '8px',
              cursor: 'pointer',
            }}
          >
            <RefreshCw style={{ width: '16px', height: '16px' }} />
          </button>
        </div>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Title */}
        <div>
          <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600' }}>
            Title
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
            style={{
              width: '100%',
              backgroundColor: '#1a1a2e',
              border: '1px solid #1e293b',
              color: '#ffffff',
              padding: '12px',
              borderRadius: '8px',
              fontSize: '14px',
              outline: 'none',
            }}
          />
        </div>

        {/* Description */}
        <div>
          <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600' }}>
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            rows={4}
            style={{
              width: '100%',
              backgroundColor: '#1a1a2e',
              border: '1px solid #1e293b',
              color: '#ffffff',
              padding: '12px',
              borderRadius: '8px',
              fontSize: '14px',
              outline: 'none',
              resize: 'vertical',
            }}
          />
        </div>

        {/* Category */}
        <div>
          <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600' }}>
            Category
          </label>
          <select
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            style={{
              width: '100%',
              backgroundColor: '#1a1a2e',
              border: '1px solid #1e293b',
              color: '#ffffff',
              padding: '12px',
              borderRadius: '8px',
              fontSize: '14px',
              outline: 'none',
            }}
          >
            <option value="">Select category...</option>
            {categories[item.type as MediaType].map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {/* Genres */}
        <div>
          <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600' }}>
            Genres
          </label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {categories[item.type as MediaType].map(genre => (
              <button
                key={genre}
                type="button"
                onClick={() => handleGenreToggle(genre)}
                style={{
                  backgroundColor: formData.genres.includes(genre) ? '#10b981' : '#1a1a2e',
                  border: formData.genres.includes(genre) ? '1px solid #10b981' : '1px solid #1e293b',
                  color: '#ffffff',
                  padding: '8px 16px',
                  borderRadius: '20px',
                  fontSize: '14px',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                {genre}
              </button>
            ))}
          </div>
        </div>

        {/* Release Year */}
        <div>
          <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600' }}>
            Release Year
          </label>
          <input
            type="number"
            value={formData.releaseYear}
            onChange={(e) => setFormData({ ...formData, releaseYear: parseInt(e.target.value) })}
            min={1900}
            max={new Date().getFullYear() + 5}
            style={{
              width: '100%',
              backgroundColor: '#1a1a2e',
              border: '1px solid #1e293b',
              color: '#ffffff',
              padding: '12px',
              borderRadius: '8px',
              fontSize: '14px',
              outline: 'none',
            }}
          />
        </div>

        {/* Personal Rating */}
        <div>
          <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600' }}>
            Personal Rating (0-10)
          </label>
          <input
            type="number"
            value={formData.personalRating}
            onChange={(e) => setFormData({ ...formData, personalRating: parseFloat(e.target.value) })}
            min={0}
            max={10}
            step={0.1}
            style={{
              width: '100%',
              backgroundColor: '#1a1a2e',
              border: '1px solid #1e293b',
              color: '#ffffff',
              padding: '12px',
              borderRadius: '8px',
              fontSize: '14px',
              outline: 'none',
            }}
          />
        </div>

        {/* Status */}
        <div>
          <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600' }}>
            Status
          </label>
          <select
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value as MediaStatus })}
            style={{
              width: '100%',
              backgroundColor: '#1a1a2e',
              border: '1px solid #1e293b',
              color: '#ffffff',
              padding: '12px',
              borderRadius: '8px',
              fontSize: '14px',
              outline: 'none',
            }}
          >
            <option value="planned">Planned</option>
            <option value="watching">Watching</option>
            <option value="playing">Playing</option>
            <option value="completed">Completed</option>
            <option value="dropped">Dropped</option>
          </select>
        </div>

        {/* Favorite */}
        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#ffffff', marginBottom: '8px', fontWeight: '600' }}>
            <input
              type="checkbox"
              checked={formData.isFavorite}
              onChange={(e) => setFormData({ ...formData, isFavorite: e.target.checked })}
              style={{ width: '16px', height: '16px' }}
            />
            Mark as Favorite
          </label>
        </div>

        {/* Personal Review */}
        <div>
          <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600' }}>
            Personal Review
          </label>
          <textarea
            value={formData.personalReview}
            onChange={(e) => setFormData({ ...formData, personalReview: e.target.value })}
            rows={3}
            placeholder="Your thoughts on this item..."
            style={{
              width: '100%',
              backgroundColor: '#1a1a2e',
              border: '1px solid #1e293b',
              color: '#ffffff',
              padding: '12px',
              borderRadius: '8px',
              fontSize: '14px',
              outline: 'none',
              resize: 'vertical',
            }}
          />
        </div>

        {/* Why It Mattered */}
        <div>
          <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600' }}>
            Why It Mattered
          </label>
          <textarea
            value={formData.whyItMattered}
            onChange={(e) => setFormData({ ...formData, whyItMattered: e.target.value })}
            rows={2}
            placeholder="Why this item is meaningful to you..."
            style={{
              width: '100%',
              backgroundColor: '#1a1a2e',
              border: '1px solid #1e293b',
              color: '#ffffff',
              padding: '12px',
              borderRadius: '8px',
              fontSize: '14px',
              outline: 'none',
              resize: 'vertical',
            }}
          />
        </div>

        {/* Artwork URLs */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600' }}>
              Poster URL
            </label>
            <input
              type="text"
              value={formData.poster}
              onChange={(e) => setFormData({ ...formData, poster: e.target.value })}
              placeholder="https://..."
              style={{
                width: '100%',
                backgroundColor: '#1a1a2e',
                border: '1px solid #1e293b',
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
              Banner URL
            </label>
            <input
              type="text"
              value={formData.banner}
              onChange={(e) => setFormData({ ...formData, banner: e.target.value })}
              placeholder="https://..."
              style={{
                width: '100%',
                backgroundColor: '#1a1a2e',
                border: '1px solid #1e293b',
                color: '#ffffff',
                padding: '12px',
                borderRadius: '8px',
                fontSize: '14px',
                outline: 'none',
              }}
            />
          </div>
        </div>

        {/* Unsaved Changes Warning */}
        {hasChanges && (
          <div style={{
            backgroundColor: '#f59e0b20',
            border: '1px solid #f59e0b',
            color: '#fbbf24',
            padding: '12px',
            borderRadius: '8px',
            fontSize: '14px',
          }}>
            You have unsaved changes. Don't forget to save!
          </div>
        )}

        {/* Buttons */}
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            type="submit"
            disabled={isSaving || !hasChanges}
            style={{
              backgroundColor: hasChanges ? '#10b981' : '#1e293b',
              color: '#ffffff',
              border: 'none',
              padding: '12px 24px',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: (isSaving || !hasChanges) ? 'not-allowed' : 'pointer',
              flex: 1,
            }}
          >
            {isSaving ? (
              <>
                <Loader2 style={{ width: '16px', height: '16px', animation: 'spin 1s linear infinite', marginRight: '8px' }} />
                Saving...
              </>
            ) : (
              <>
                <Save style={{ width: '16px', height: '16px', marginRight: '8px' }} />
                Save Changes
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleCancel}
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
      </form>
    </div>
  );
}
