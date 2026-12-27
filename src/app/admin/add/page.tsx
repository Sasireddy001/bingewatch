'use client';

import { useState } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { MediaItem, MediaType, MediaStatus } from '@/types/media';
import { searchTMDB, getTMDBMovie, getTMDBTV, getTMDBPosterUrl, getTMDBBackdropUrl } from '@/lib/tmdb';

export default function AddItem() {
  const { addItem, isLoading, error } = useMediaStoreV2();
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
  const [isSearching, setIsSearching] = useState(false);

  const handleSearchTMDB = async () => {
    if (!formData.title) return;
    
    setIsSearching(true);
    try {
      const searchType = formData.type === 'series' ? 'tv' : 'movie';
      const results = await searchTMDB(formData.title, searchType);
      
      if (results && results.length > 0) {
        const bestMatch = results[0];
        
        if (formData.type === 'movie') {
          const details = await getTMDBMovie(bestMatch.id);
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
          const details = await getTMDBTV(bestMatch.id);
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
            });
          }
        }
      }
    } catch (error) {
      console.error('Failed to search TMDB:', error);
      alert('Failed to search TMDB. Please fill in the form manually.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addItem(formData);
      alert('Item added successfully!');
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
    } catch (error) {
      alert('Failed to add item');
    }
  };

  return (
    <div style={{ padding: '24px' }}>
      <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', marginBottom: '16px' }}>
        Add New Item
      </h1>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '600px' }}>
        <div>
          <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600' }}>
            Title
          </label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
              style={{
                flex: 1,
                padding: '12px',
                backgroundColor: '#262626',
                border: '1px solid #333333',
                color: '#ffffff',
                borderRadius: '8px',
                outline: 'none',
              }}
            />
            {(formData.type === 'movie' || formData.type === 'series') && (
              <button
                type="button"
                onClick={handleSearchTMDB}
                disabled={isSearching || !formData.title}
                style={{
                  padding: '12px 16px',
                  backgroundColor: isSearching || !formData.title ? '#1e293b' : '#3b82f6',
                  border: '1px solid #333333',
                  color: '#ffffff',
                  borderRadius: '8px',
                  cursor: isSearching || !formData.title ? 'not-allowed' : 'pointer',
                  fontSize: '14px',
                }}
              >
                {isSearching ? 'Searching...' : 'Search TMDB'}
              </button>
            )}
          </div>
        </div>

        <div>
          <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600' }}>
            Type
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
            }}
          >
            <option value="movie">Movie</option>
            <option value="anime">Anime</option>
            <option value="series">Series</option>
            <option value="game">Game</option>
            <option value="music">Music</option>
          </select>
        </div>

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
              padding: '12px',
              backgroundColor: '#262626',
              border: '1px solid #333333',
              color: '#ffffff',
              borderRadius: '8px',
              outline: 'none',
            }}
          />
        </div>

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
          }}
        >
          {isLoading ? 'Adding...' : 'Add Item'}
        </button>
      </form>
    </div>
  );
}
