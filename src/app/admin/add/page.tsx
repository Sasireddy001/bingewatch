'use client';

import { useState } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { MediaItem, MediaType, MediaStatus } from '@/types/media';
import { Plus, X, Search, Loader2 } from 'lucide-react';

export default function AddItem() {
  const { addItem, isLoading, error } = useMediaStoreV2();
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [selectedResult, setSelectedResult] = useState<any>(null);

  const [formData, setFormData] = useState({
    type: 'movie' as MediaType,
    title: '',
    description: '',
    category: '',
    genres: [] as string[],
    poster: '',
    banner: '',
    releaseYear: new Date().getFullYear(),
    status: 'planned' as MediaStatus,
    personalRating: 0,
    personalReview: '',
    whyItMattered: '',
    isFavorite: false,
    language: 'English',
    runtime: 0,
    tags: [] as string[],
    collections: [] as string[],
    watchHistory: [] as any[],
  });

  const categories: Record<MediaType, string[]> = {
    movie: ['Action', 'Thriller', 'Crime', 'Drama', 'Mystery', 'Sci-Fi', 'Horror', 'Fantasy', 'Animation', 'Comedy'],
    anime: ['Shonen', 'Seinen', 'Isekai', 'Romance', 'Slice of Life', 'Sports', 'Psychological', 'Adventure', 'Fantasy'],
    series: ['Crime', 'Thriller', 'Drama', 'Sci-Fi', 'Fantasy', 'Comedy', 'Documentary'],
    game: ['RPG', 'Action', 'Adventure', 'Open World', 'FPS', 'Strategy', 'Racing', 'Survival', 'Horror', 'Indie'],
    music: ['Rock', 'Pop', 'Hip-Hop', 'Electronic', 'Classical', 'Jazz', 'R&B', 'Country', 'Indie', 'Metal'],
  };

  const handleSearch = async () => {
    if (!formData.title || formData.title.length < 2) {
      alert('Please enter at least 2 characters to search');
      return;
    }

    setIsSearching(true);
    setSearchResults([]);

    try {
      let endpoint = '';
      if (formData.type === 'movie' || formData.type === 'series') {
        endpoint = `/api/details?provider=tmdb&type=${formData.type}&query=${encodeURIComponent(formData.title)}`;
      } else {
        endpoint = `/api/details?provider=manual&type=${formData.type}&query=${encodeURIComponent(formData.title)}`;
      }

      const response = await fetch(endpoint);
      const data = await response.json();

      if (data.results && data.results.length > 0) {
        setSearchResults(data.results);
      } else {
        setSearchResults([]);
      }
    } catch (error) {
      console.error('Search error:', error);
      alert('Search failed. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectResult = (result: any) => {
    setSelectedResult(result);
    setFormData({
      ...formData,
      title: result.title || result.name,
      description: result.overview || result.description || '',
      poster: result.poster_path || result.image || '',
      banner: result.backdrop_path || '',
      releaseYear: result.release_date ? new Date(result.release_date).getFullYear() : formData.releaseYear,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await addItem(formData);
      alert('Item added successfully!');
      // Reset form
      setFormData({
        type: 'movie',
        title: '',
        description: '',
        category: '',
        genres: [],
        poster: '',
        banner: '',
        releaseYear: new Date().getFullYear(),
        status: 'planned',
        personalRating: 0,
        personalReview: '',
        whyItMattered: '',
        isFavorite: false,
        language: 'English',
        runtime: 0,
        tags: [],
        collections: [],
        watchHistory: [],
      });
      setSearchResults([]);
      setSelectedResult(null);
    } catch (error) {
      alert('Failed to add item. Please try again.');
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

  return (
    <div style={{ padding: '24px', maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{
        fontSize: 'clamp(24px, 4vw, 32px)',
        fontWeight: 'bold',
        color: '#ffffff',
        marginBottom: '8px',
      }}>
        Add New Item
      </h1>
      <p style={{ color: '#9ca3af', marginBottom: '32px' }}>
        Add a new item to your entertainment archive
      </p>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Media Type */}
        <div>
          <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600' }}>
            Media Type
          </label>
          <select
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value as MediaType })}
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
            <option value="movie">Movie</option>
            <option value="anime">Anime</option>
            <option value="series">Series</option>
            <option value="game">Game</option>
            <option value="music">Music</option>
          </select>
        </div>

        {/* Title & Search */}
        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600' }}>
              Title
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Enter title or search from provider..."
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
          <div>
            <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600' }}>
              &nbsp;
            </label>
            <button
              type="button"
              onClick={handleSearch}
              disabled={isSearching}
              style={{
                backgroundColor: '#10b981',
                color: '#ffffff',
                border: 'none',
                padding: '12px 24px',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: isSearching ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              {isSearching ? (
                <Loader2 style={{ width: '16px', height: '16px', animation: 'spin 1s linear infinite' }} />
              ) : (
                <>
                  <Search style={{ width: '16px', height: '16px' }} />
                  Search
                </>
              )}
            </button>
          </div>
        </div>

        {/* Search Results */}
        {searchResults.length > 0 && (
          <div>
            <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600' }}>
              Search Results
            </label>
            <div style={{
              maxHeight: '200px',
              overflowY: 'auto',
              backgroundColor: '#1a1a2e',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '8px',
            }}>
              {searchResults.map((result) => (
                <div
                  key={result.id}
                  onClick={() => handleSelectResult(result)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '8px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    transition: 'background 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#1e293b';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  {result.poster_path && (
                    <img
                      src={`https://image.tmdb.org/t/p/w92${result.poster_path}`}
                      alt={result.title || result.name}
                      style={{ width: '40px', height: '60px', objectFit: 'cover', borderRadius: '4px' }}
                    />
                  )}
                  <div style={{ flex: 1 }}>
                    <div style={{ color: '#ffffff', fontSize: '14px', fontWeight: '600' }}>
                      {result.title || result.name}
                    </div>
                    <div style={{ color: '#9ca3af', fontSize: '12px' }}>
                      {result.release_date ? new Date(result.release_date).getFullYear() : 'N/A'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Description */}
        <div>
          <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600' }}>
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            rows={4}
            placeholder="Brief description..."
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
            {categories[formData.type].map(cat => (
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
            {categories[formData.type].map(genre => (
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

        {/* Submit */}
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            type="submit"
            disabled={isLoading}
            style={{
              backgroundColor: '#10b981',
              color: '#ffffff',
              border: 'none',
              padding: '12px 24px',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              flex: 1,
            }}
          >
            {isLoading ? 'Adding...' : 'Add Item'}
          </button>
          <button
            type="button"
            onClick={() => window.history.back()}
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
