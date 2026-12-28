'use client';

import { useState } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { MediaItem, MediaType, MediaStatus } from '@/types/media';
import { searchTMDB, getTMDBMovie, getTMDBTV, getTMDBPosterUrl, getTMDBBackdropUrl } from '@/lib/tmdb';
import { searchJikan, getJikanAnime, getJikanPosterUrl } from '@/lib/jikan';

export default function AddItem() {
  const { addItem, isLoading, error, items } = useMediaStoreV2();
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
    director: '',
    tags: [] as string[],
    collections: [] as string[],
    watchHistory: [] as any[],
    numberOfSeasons: 0,
    numberOfEpisodes: 0,
  });
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [isUploadingPoster, setIsUploadingPoster] = useState(false);
  const [isUploadingBanner, setIsUploadingBanner] = useState(false);
  const [posterPreview, setPosterPreview] = useState('');
  const [bannerPreview, setBannerPreview] = useState('');

  const handleSearchTMDB = async () => {
    if (!formData.title || formData.title.trim() === '') {
      alert('Please enter a title to search.');
      return;
    }

    setIsSearching(true);
    try {
      if (formData.type === 'anime') {
        // Use Jikan API for Anime
        const results = await searchJikan(formData.title);
        setSearchResults(results || []);
        setShowSearchResults(true);
      } else {
        // Use TMDB API for Movies and Series
        const searchType = formData.type === 'series' ? 'tv' : 'movie';
        const results = await searchTMDB(formData.title, searchType);
        setSearchResults(results || []);
        setShowSearchResults(true);
      }
    } catch (error) {
      console.error('Failed to search:', error);
      setSearchResults([]);
      setShowSearchResults(true);
      if (formData.type === 'anime') {
        alert('Failed to search Anime via Jikan API. The service might be rate-limited. Please try again later or fill in the form manually.');
      } else {
        alert('Failed to search TMDB. Please ensure NEXT_PUBLIC_TMDB_API_KEY is set in your environment variables, or fill in the form manually.');
      }
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectResult = async (result: any) => {
    setShowSearchResults(false);
    setIsSearching(true);

    try {
      if (formData.type === 'anime') {
        const details = await getJikanAnime(result.mal_id);
        if (details) {
          setFormData({
            ...formData,
            title: details.title || formData.title,
            description: details.synopsis || '',
            genres: details.genres?.map((g: any) => g.name) || [],
            poster: getJikanPosterUrl(details, 'large') || '',
            banner: getJikanPosterUrl(details, 'large') || '',
            releaseYear: details.year || formData.releaseYear,
            runtime: details.duration ? parseInt(details.duration) || 0 : 0,
            language: 'Japanese',
            numberOfEpisodes: details.episodes || 0,
          });
        }
      } else if (formData.type === 'movie') {
        const details = await getTMDBMovie(result.id);
        if (details) {
          setFormData({
            ...formData,
            title: details.title || formData.title,
            description: details.overview || '',
            genres: details.genres?.map((g: any) => g.name) || [],
            poster: getTMDBPosterUrl(details.poster_path) || '',
            banner: getTMDBBackdropUrl(details.backdrop_path) || '',
            releaseYear: details.release_date?.split('-')[0] ? parseInt(details.release_date.split('-')[0]) : formData.releaseYear,
            runtime: details.runtime || 0,
            language: details.original_language || 'English',
          });
        }
      } else if (formData.type === 'series') {
        const details = await getTMDBTV(result.id);
        if (details) {
          setFormData({
            ...formData,
            title: details.name || formData.title,
            description: details.overview || '',
            genres: details.genres?.map((g: any) => g.name) || [],
            poster: getTMDBPosterUrl(details.poster_path) || '',
            banner: getTMDBBackdropUrl(details.backdrop_path) || '',
            releaseYear: details.first_air_date?.split('-')[0] ? parseInt(details.first_air_date.split('-')[0]) : formData.releaseYear,
            runtime: details.episode_run_time?.[0] || 0,
            language: details.original_language || 'English',
            numberOfSeasons: details.number_of_seasons || 0,
            numberOfEpisodes: details.number_of_episodes || 0,
          });
        }
      }
    } catch (error) {
      console.error('Failed to fetch details:', error);
      alert('Failed to fetch details. Please fill in the form manually.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Form validation
    if (!formData.title || formData.title.trim() === '') {
      alert('Please enter a title.');
      return;
    }

    if (!formData.type) {
      alert('Please select a type.');
      return;
    }

    // Check for duplicates
    const duplicate = items.find(
      existingItem => existingItem.title.toLowerCase() === formData.title.toLowerCase() && existingItem.type === formData.type
    );

    if (duplicate) {
      alert(`An item with the title "${formData.title}" of type "${formData.type}" already exists in your catalog.`);
      return;
    }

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
        director: '',
        tags: [],
        collections: [],
        watchHistory: [],
        numberOfSeasons: 0,
        numberOfEpisodes: 0,
      });
      setPosterPreview('');
      setBannerPreview('');
    } catch (error) {
      alert('Failed to add item');
    }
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
        setFormData({ ...formData, poster: data.url });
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
        setFormData({ ...formData, banner: data.url });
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

  return (
    <>
      <style jsx>{`
        @media (max-width: 768px) {
          .form-grid {
            grid-template-columns: 1fr !important;
          }
          .image-upload-grid {
            grid-template-columns: 1fr !important;
          }
          .button-group {
            flex-direction: column !important;
          }
          .button-group button {
            width: 100% !important;
          }
        }
      `}</style>
      <div style={{ padding: '24px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', marginBottom: '16px', fontFamily: 'Inter, sans-serif' }}>
          Add New Item
        </h1>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '900px' }}>
        
        {/* Basic Info Section */}
        <div style={{ 
          backgroundColor: '#1a1a1a', 
          border: '1px solid #333333', 
          borderRadius: '12px', 
          padding: '20px' 
        }}>
          <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#ffffff', marginBottom: '16px', fontFamily: 'Inter, sans-serif' }}>
            Basic Information
          </h2>
          
          <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600', fontFamily: 'Inter, sans-serif' }}>
                Type *
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as MediaType })}
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: '#262626',
                  border: '1px solid #333333',
                  color: '#ffffff',
                  borderRadius: '8px',
                  outline: 'none',
                  fontSize: '14px',
                  fontFamily: 'Inter, sans-serif',
                  cursor: 'pointer',
                }}
              >
                <option value="movie">Movie</option>
                <option value="anime">Anime</option>
                <option value="series">Series</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600', fontFamily: 'Inter, sans-serif' }}>
                Release Year *
              </label>
              <input
                type="number"
                value={formData.releaseYear}
                onChange={(e) => setFormData({ ...formData, releaseYear: parseInt(e.target.value) || new Date().getFullYear() })}
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: '#262626',
                  border: '1px solid #333333',
                  color: '#ffffff',
                  borderRadius: '8px',
                  outline: 'none',
                  fontSize: '14px',
                  fontFamily: 'Inter, sans-serif',
                }}
              />
            </div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600', fontFamily: 'Inter, sans-serif' }}>
              Title *
            </label>
            <div style={{ display: 'flex', gap: '12px' }}>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                placeholder="Enter title..."
                style={{
                  flex: 1,
                  padding: '12px',
                  backgroundColor: '#262626',
                  border: '1px solid #333333',
                  color: '#ffffff',
                  borderRadius: '8px',
                  outline: 'none',
                  fontSize: '14px',
                  fontFamily: 'Inter, sans-serif',
                }}
              />
              {(formData.type === 'movie' || formData.type === 'series') && (
                <button
                  type="button"
                  onClick={handleSearchTMDB}
                  disabled={isSearching || !formData.title}
                  style={{
                    padding: '12px 20px',
                    backgroundColor: isSearching || !formData.title ? '#1e293b' : '#3b82f6',
                    border: '1px solid #3b82f6',
                    color: '#ffffff',
                    borderRadius: '8px',
                    cursor: isSearching || !formData.title ? 'not-allowed' : 'pointer',
                    fontSize: '14px',
                    fontWeight: '600',
                    fontFamily: 'Inter, sans-serif',
                    transition: 'background-color 0.2s, border-color 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    if (!isSearching && formData.title) {
                      e.currentTarget.style.backgroundColor = '#2563eb';
                      e.currentTarget.style.borderColor = '#2563eb';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSearching && formData.title) {
                      e.currentTarget.style.backgroundColor = '#3b82f6';
                      e.currentTarget.style.borderColor = '#3b82f6';
                    }
                  }}
                >
                  {isSearching ? 'Searching...' : '🔍 Search Metadata'}
                </button>
              )}
            </div>

            {/* Search Results */}
            {showSearchResults && (
              <div style={{ marginTop: '16px', backgroundColor: '#1a1a1a', border: '1px solid #333', borderRadius: '8px', padding: '16px', maxHeight: '400px', overflowY: 'auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#ffffff', margin: 0 }}>
                    Search Results ({searchResults.length})
                  </h3>
                  <button
                    onClick={() => setShowSearchResults(false)}
                    style={{
                      backgroundColor: 'transparent',
                      border: 'none',
                      color: '#9ca3af',
                      cursor: 'pointer',
                      fontSize: '20px',
                      padding: '4px 8px',
                    }}
                  >
                    ✕
                  </button>
                </div>
                {searchResults.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {searchResults.map((result, index) => (
                      <div
                        key={index}
                        onClick={() => handleSelectResult(result)}
                        style={{
                          display: 'flex',
                          gap: '12px',
                          padding: '12px',
                          backgroundColor: '#262626',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          transition: 'background-color 0.2s',
                          border: '1px solid #333',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = '#333';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = '#262626';
                        }}
                      >
                        <img
                          src={
                            formData.type === 'anime'
                              ? result.images?.jpg?.image_url || result.images?.webp?.image_url || ''
                              : `https://image.tmdb.org/t/p/w92${result.poster_path}`
                          }
                          alt={formData.type === 'anime' ? result.title : (result.title || result.name)}
                          style={{ width: '50px', height: '75px', objectFit: 'cover', borderRadius: '4px', backgroundColor: '#333' }}
                        />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: '14px', fontWeight: '600', color: '#ffffff', marginBottom: '4px' }}>
                            {formData.type === 'anime' ? result.title : (result.title || result.name)}
                          </div>
                          <div style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '4px' }}>
                            {formData.type === 'anime'
                              ? `${result.year || 'N/A'} • ${result.episodes || '?'} episodes`
                              : `${result.release_date || result.first_air_date || 'N/A'} • ${formData.type === 'movie' ? 'Movie' : 'TV Series'}`
                            }
                          </div>
                          <div style={{ fontSize: '12px', color: '#6b7280', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {formData.type === 'anime' ? result.synopsis : (result.overview || '')}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '24px', color: '#9ca3af' }}>
                    No results found. Try a different search term.
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600', fontFamily: 'Inter, sans-serif' }}>
                Language
              </label>
              <input
                type="text"
                value={formData.language}
                onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                placeholder="English"
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: '#262626',
                  border: '1px solid #333333',
                  color: '#ffffff',
                  borderRadius: '8px',
                  outline: 'none',
                  fontSize: '14px',
                  fontFamily: 'Inter, sans-serif',
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600', fontFamily: 'Inter, sans-serif' }}>
                Runtime (minutes)
              </label>
              <input
                type="number"
                value={formData.runtime}
                onChange={(e) => setFormData({ ...formData, runtime: parseInt(e.target.value) || 0 })}
                placeholder="120"
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: '#262626',
                  border: '1px solid #333333',
                  color: '#ffffff',
                  borderRadius: '8px',
                  outline: 'none',
                  fontSize: '14px',
                  fontFamily: 'Inter, sans-serif',
                }}
              />
            </div>

            {(formData.type === 'series' || formData.type === 'anime') && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                {formData.type === 'series' && (
                  <div>
                    <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600', fontFamily: 'Inter, sans-serif' }}>
                      Number of Seasons
                    </label>
                    <input
                      type="number"
                      value={formData.numberOfSeasons}
                      onChange={(e) => setFormData({ ...formData, numberOfSeasons: parseInt(e.target.value) || 0 })}
                      placeholder="1"
                      style={{
                        width: '100%',
                        padding: '12px',
                        backgroundColor: '#262626',
                        border: '1px solid #333333',
                        color: '#ffffff',
                        borderRadius: '8px',
                        outline: 'none',
                        fontSize: '14px',
                        fontFamily: 'Inter, sans-serif',
                      }}
                    />
                  </div>
                )}

                <div>
                  <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600', fontFamily: 'Inter, sans-serif' }}>
                    Number of Episodes
                  </label>
                  <input
                    type="number"
                    value={formData.numberOfEpisodes}
                    onChange={(e) => setFormData({ ...formData, numberOfEpisodes: parseInt(e.target.value) || 0 })}
                    placeholder="10"
                    style={{
                      width: '100%',
                      padding: '12px',
                      backgroundColor: '#262626',
                      border: '1px solid #333333',
                      color: '#ffffff',
                      borderRadius: '8px',
                      outline: 'none',
                      fontSize: '14px',
                      fontFamily: 'Inter, sans-serif',
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Conditional fields for Movies/Series/Anime */}
          {(formData.type === 'movie' || formData.type === 'series' || formData.type === 'anime') && (
            <div style={{ marginTop: '16px' }}>
              <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600', fontFamily: 'Inter, sans-serif' }}>
                Director
              </label>
              <input
                type="text"
                value={formData.director}
                onChange={(e) => setFormData({ ...formData, director: e.target.value })}
                placeholder="Christopher Nolan"
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: '#262626',
                  border: '1px solid #333333',
                  color: '#ffffff',
                  borderRadius: '8px',
                  outline: 'none',
                  fontSize: '14px',
                  fontFamily: 'Inter, sans-serif',
                }}
              />
            </div>
          )}
        </div>

        {/* Images Section */}
        <div style={{ 
          backgroundColor: '#1a1a1a', 
          border: '1px solid #333333', 
          borderRadius: '12px', 
          padding: '20px' 
        }}>
          <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#ffffff', marginBottom: '16px', fontFamily: 'Inter, sans-serif' }}>
            Images
          </h2>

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
                value={formData.poster}
                onChange={(e) => setFormData({ ...formData, poster: e.target.value })}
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
                value={formData.banner}
                onChange={(e) => setFormData({ ...formData, banner: e.target.value })}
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
        </div>

        {/* Details Section */}
        <div style={{ 
          backgroundColor: '#1a1a1a', 
          border: '1px solid #333333', 
          borderRadius: '12px', 
          padding: '20px' 
        }}>
          <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#ffffff', marginBottom: '16px', fontFamily: 'Inter, sans-serif' }}>
            Details
          </h2>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600', fontFamily: 'Inter, sans-serif' }}>
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
              placeholder="Brief description..."
              style={{
                width: '100%',
                padding: '12px',
                backgroundColor: '#262626',
                border: '1px solid #333333',
                color: '#ffffff',
                borderRadius: '8px',
                outline: 'none',
                fontSize: '14px',
                fontFamily: 'Inter, sans-serif',
                resize: 'vertical',
              }}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600', fontFamily: 'Inter, sans-serif' }}>
              Genres (comma-separated)
            </label>
            <input
              type="text"
              value={formData.genres.join(', ')}
              onChange={(e) => setFormData({ ...formData, genres: e.target.value.split(',').map(g => g.trim()).filter(Boolean) })}
              placeholder="Action, Drama, Thriller"
              style={{
                width: '100%',
                padding: '12px',
                backgroundColor: '#262626',
                border: '1px solid #333333',
                color: '#ffffff',
                borderRadius: '8px',
                outline: 'none',
                fontSize: '14px',
                fontFamily: 'Inter, sans-serif',
              }}
            />
          </div>

          <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600', fontFamily: 'Inter, sans-serif' }}>
                Category
              </label>
              <input
                type="text"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                placeholder="Action"
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: '#262626',
                  border: '1px solid #333333',
                  color: '#ffffff',
                  borderRadius: '8px',
                  outline: 'none',
                  fontSize: '14px',
                  fontFamily: 'Inter, sans-serif',
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600', fontFamily: 'Inter, sans-serif' }}>
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as MediaStatus })}
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: '#262626',
                  border: '1px solid #333333',
                  color: '#ffffff',
                  borderRadius: '8px',
                  outline: 'none',
                  fontSize: '14px',
                  fontFamily: 'Inter, sans-serif',
                  cursor: 'pointer',
                }}
              >
                <option value="planned">Planned</option>
                <option value="watching">Watching</option>
                <option value="completed">Completed</option>
                <option value="dropped">Dropped</option>
              </select>
            </div>
          </div>
        </div>

        {/* Rating & Review Section */}
        <div style={{ 
          backgroundColor: '#1a1a1a', 
          border: '1px solid #333333', 
          borderRadius: '12px', 
          padding: '20px' 
        }}>
          <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#ffffff', marginBottom: '16px', fontFamily: 'Inter, sans-serif' }}>
            Rating & Review
          </h2>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600', fontFamily: 'Inter, sans-serif' }}>
              Personal Rating (0-10)
            </label>
            <input
              type="number"
              min="0"
              max="10"
              step="0.5"
              value={formData.personalRating}
              onChange={(e) => setFormData({ ...formData, personalRating: parseFloat(e.target.value) || 0 })}
              placeholder="8.5"
              style={{
                width: '100%',
                padding: '12px',
                backgroundColor: '#262626',
                border: '1px solid #333333',
                color: '#ffffff',
                borderRadius: '8px',
                outline: 'none',
                fontSize: '14px',
                fontFamily: 'Inter, sans-serif',
              }}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600', fontFamily: 'Inter, sans-serif' }}>
              Personal Review
            </label>
            <textarea
              value={formData.personalReview}
              onChange={(e) => setFormData({ ...formData, personalReview: e.target.value })}
              rows={4}
              placeholder="Your thoughts..."
              style={{
                width: '100%',
                padding: '12px',
                backgroundColor: '#262626',
                border: '1px solid #333333',
                color: '#ffffff',
                borderRadius: '8px',
                outline: 'none',
                fontSize: '14px',
                fontFamily: 'Inter, sans-serif',
                resize: 'vertical',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600', fontFamily: 'Inter, sans-serif' }}>
              Why It Mattered
            </label>
            <textarea
              value={formData.whyItMattered}
              onChange={(e) => setFormData({ ...formData, whyItMattered: e.target.value })}
              rows={3}
              placeholder="Why this item is special to you..."
              style={{
                width: '100%',
                padding: '12px',
                backgroundColor: '#262626',
                border: '1px solid #333333',
                color: '#ffffff',
                borderRadius: '8px',
                outline: 'none',
                fontSize: '14px',
                fontFamily: 'Inter, sans-serif',
                resize: 'vertical',
              }}
            />
          </div>
        </div>

        {/* Options Section */}
        <div style={{ 
          backgroundColor: '#1a1a1a', 
          border: '1px solid #333333', 
          borderRadius: '12px', 
          padding: '20px' 
        }}>
          <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#ffffff', marginBottom: '16px', fontFamily: 'Inter, sans-serif' }}>
            Options
          </h2>

          <label style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#ffffff', cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>
            <input
              type="checkbox"
              checked={formData.isFavorite}
              onChange={(e) => setFormData({ ...formData, isFavorite: e.target.checked })}
              style={{ width: '20px', height: '20px', cursor: 'pointer' }}
            />
            <span>Mark as Favorite ⭐</span>
          </label>
        </div>

        {/* Action Buttons */}
        <div className="button-group" style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          <button
            type="button"
            onClick={() => {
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
                director: '',
                tags: [],
                collections: [],
                watchHistory: [],
                numberOfSeasons: 0,
                numberOfEpisodes: 0,
              });
              setPosterPreview('');
              setBannerPreview('');
            }}
            style={{
              padding: '12px 24px',
              backgroundColor: '#262626',
              border: '1px solid #333333',
              color: '#ffffff',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              fontFamily: 'Inter, sans-serif',
              transition: 'background-color 0.2s, border-color 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#333333';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#262626';
            }}
          >
            Clear Form
          </button>

          <button
            type="submit"
            disabled={isLoading}
            style={{
              padding: '12px 32px',
              backgroundColor: isLoading ? '#1e293b' : '#10b981',
              border: '1px solid #10b981',
              color: '#ffffff',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              fontFamily: 'Inter, sans-serif',
              transition: 'background-color 0.2s, border-color 0.2s',
            }}
            onMouseEnter={(e) => {
              if (!isLoading) {
                e.currentTarget.style.backgroundColor = '#059669';
                e.currentTarget.style.borderColor = '#059669';
              }
            }}
            onMouseLeave={(e) => {
              if (!isLoading) {
                e.currentTarget.style.backgroundColor = '#10b981';
                e.currentTarget.style.borderColor = '#10b981';
              }
            }}
          >
            {isLoading ? 'Adding...' : '✓ Add Item'}
          </button>
        </div>
      </form>
    </div>
    </>
  );
}
