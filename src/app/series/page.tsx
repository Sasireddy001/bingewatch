'use client';

import { useState, useMemo } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import Link from 'next/link';

export default function SeriesPage() {
  const { items, isLoading, error } = useMediaStoreV2();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('year-desc');
  const [filterLanguage, setFilterLanguage] = useState('');
  const [filterDirector, setFilterDirector] = useState('');
  const [filterGenre, setFilterGenre] = useState('');

  // Get unique values for filters
  const uniqueLanguages = useMemo(() => {
    const languages = new Set(items
      .filter(item => item.type === 'series' && item.language)
      .map(item => item.language));
    return Array.from(languages).sort();
  }, [items]);

  const uniqueDirectors = useMemo(() => {
    const directors = new Set(items
      .filter(item => item.type === 'series' && item.director)
      .map(item => item.director));
    return Array.from(directors).sort();
  }, [items]);

  const uniqueGenres = useMemo(() => {
    const genres = new Set<string>();
    items
      .filter(item => item.type === 'series' && item.genres)
      .forEach(item => item.genres.forEach(genre => genres.add(genre)));
    return Array.from(genres).sort();
  }, [items]);

  const series = useMemo(() => {
    let filtered = items.filter(item => item.type === 'series');

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(item =>
        item.title.toLowerCase().includes(query) ||
        (item.description && item.description.toLowerCase().includes(query))
      );
    }

    // Language filter
    if (filterLanguage) {
      filtered = filtered.filter(item => item.language === filterLanguage);
    }

    // Director filter
    if (filterDirector) {
      filtered = filtered.filter(item => item.director === filterDirector);
    }

    // Genre filter
    if (filterGenre) {
      filtered = filtered.filter(item => item.genres && item.genres.includes(filterGenre));
    }

    // Sorting
    const sorted = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'year-desc':
          return (b.releaseYear || 0) - (a.releaseYear || 0);
        case 'year-asc':
          return (a.releaseYear || 0) - (b.releaseYear || 0);
        case 'rating-desc':
          return (b.personalRating || 0) - (a.personalRating || 0);
        case 'rating-asc':
          return (a.personalRating || 0) - (b.personalRating || 0);
        case 'title-asc':
          return a.title.localeCompare(b.title);
        case 'title-desc':
          return b.title.localeCompare(a.title);
        case 'episodes-desc':
          return (b.numberOfEpisodes || 0) - (a.numberOfEpisodes || 0);
        case 'episodes-asc':
          return (a.numberOfEpisodes || 0) - (b.numberOfEpisodes || 0);
        default:
          return 0;
      }
    });

    return sorted;
  }, [items, searchQuery, sortBy, filterLanguage, filterDirector, filterGenre]);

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
          .filter-grid {
            grid-template-columns: 1fr !important;
          }
          .filter-card {
            padding: '16px' !important;
          }
          .clear-filters-btn {
            width: '100%' !important;
          }
        }
      `}</style>
      <div style={{ padding: '24px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', marginBottom: '16px', fontFamily: 'Inter, sans-serif' }}>
          Series
        </h1>
        <p style={{ color: '#9ca3af', marginBottom: '24px', fontFamily: 'Inter, sans-serif' }}>
          {series.length} series
        </p>

        {/* Search and Filters */}
        <div className="filter-card" style={{ 
          backgroundColor: '#1a1a1a', 
          border: '1px solid #333333', 
          borderRadius: '12px', 
          padding: '20px', 
          marginBottom: '24px' 
        }}>
          <input
            type="text"
            placeholder="Search series..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '12px 16px',
              marginBottom: '16px',
              backgroundColor: '#262626',
              border: '1px solid #333333',
              color: '#ffffff',
              borderRadius: '8px',
              outline: 'none',
              fontSize: '14px',
              fontFamily: 'Inter, sans-serif',
              transition: 'border-color 0.2s',
            }}
            onFocus={(e) => e.currentTarget.style.borderColor = '#3b82f6'}
            onBlur={(e) => e.currentTarget.style.borderColor = '#333333'}
          />

          <div className="filter-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
            {/* Sort */}
            <div>
              <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600', fontSize: '13px', fontFamily: 'Inter, sans-serif', letterSpacing: '0.5px' }}>
                SORT BY
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  backgroundColor: '#262626',
                  border: '1px solid #333333',
                  color: '#ffffff',
                  borderRadius: '6px',
                  outline: 'none',
                  fontSize: '14px',
                  fontFamily: 'Inter, sans-serif',
                  cursor: 'pointer',
                  transition: 'border-color 0.2s',
                }}
                onFocus={(e) => e.currentTarget.style.borderColor = '#3b82f6'}
                onBlur={(e) => e.currentTarget.style.borderColor = '#333333'}
              >
                <option value="year-desc">Year (Newest First)</option>
                <option value="year-asc">Year (Oldest First)</option>
                <option value="episodes-desc">Episodes (Most First)</option>
                <option value="episodes-asc">Episodes (Fewest First)</option>
                <option value="rating-desc">Rating (Highest First)</option>
                <option value="rating-asc">Rating (Lowest First)</option>
                <option value="title-asc">Title (A-Z)</option>
                <option value="title-desc">Title (Z-A)</option>
              </select>
            </div>

            {/* Language Filter */}
            <div>
              <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600', fontSize: '13px', fontFamily: 'Inter, sans-serif', letterSpacing: '0.5px' }}>
                LANGUAGE
              </label>
              <select
                value={filterLanguage}
                onChange={(e) => setFilterLanguage(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  backgroundColor: '#262626',
                  border: '1px solid #333333',
                  color: '#ffffff',
                  borderRadius: '6px',
                  outline: 'none',
                  fontSize: '14px',
                  fontFamily: 'Inter, sans-serif',
                  cursor: 'pointer',
                  transition: 'border-color 0.2s',
                }}
                onFocus={(e) => e.currentTarget.style.borderColor = '#3b82f6'}
                onBlur={(e) => e.currentTarget.style.borderColor = '#333333'}
              >
                <option value="">All Languages</option>
                {uniqueLanguages.map(lang => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </select>
            </div>

            {/* Director Filter */}
            <div>
              <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600', fontSize: '13px', fontFamily: 'Inter, sans-serif', letterSpacing: '0.5px' }}>
                DIRECTOR
              </label>
              <select
                value={filterDirector}
                onChange={(e) => setFilterDirector(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  backgroundColor: '#262626',
                  border: '1px solid #333333',
                  color: '#ffffff',
                  borderRadius: '6px',
                  outline: 'none',
                  fontSize: '14px',
                  fontFamily: 'Inter, sans-serif',
                  cursor: 'pointer',
                  transition: 'border-color 0.2s',
                }}
                onFocus={(e) => e.currentTarget.style.borderColor = '#3b82f6'}
                onBlur={(e) => e.currentTarget.style.borderColor = '#333333'}
              >
                <option value="">All Directors</option>
                {uniqueDirectors.map(director => (
                  <option key={director} value={director}>{director}</option>
                ))}
              </select>
            </div>

            {/* Genre Filter */}
            <div>
              <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600', fontSize: '13px', fontFamily: 'Inter, sans-serif', letterSpacing: '0.5px' }}>
                GENRE
              </label>
              <select
                value={filterGenre}
                onChange={(e) => setFilterGenre(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  backgroundColor: '#262626',
                  border: '1px solid #333333',
                  color: '#ffffff',
                  borderRadius: '6px',
                  outline: 'none',
                  fontSize: '14px',
                  fontFamily: 'Inter, sans-serif',
                  cursor: 'pointer',
                  transition: 'border-color 0.2s',
                }}
                onFocus={(e) => e.currentTarget.style.borderColor = '#3b82f6'}
                onBlur={(e) => e.currentTarget.style.borderColor = '#333333'}
              >
                <option value="">All Genres</option>
                {uniqueGenres.map(genre => (
                  <option key={genre} value={genre}>{genre}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Clear Filters Button */}
          {(filterLanguage || filterDirector || filterGenre || sortBy !== 'year-desc') && (
            <button
              className="clear-filters-btn"
              onClick={() => {
                setFilterLanguage('');
                setFilterDirector('');
                setFilterGenre('');
                setSortBy('year-desc');
              }}
              style={{
                marginTop: '16px',
                padding: '10px 24px',
                backgroundColor: '#262626',
                border: '1px solid #333333',
                color: '#ffffff',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '600',
                fontFamily: 'Inter, sans-serif',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#333333';
                e.currentTarget.style.borderColor = '#3b82f6';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#262626';
                e.currentTarget.style.borderColor = '#333333';
              }}
            >
              Clear Filters
            </button>
          )}
        </div>

      {series.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '64px 24px', color: '#9ca3af' }}>
          No series found
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
          {series.map((item) => (
            <Link
              key={item.id}
              href={`/series/${item.id}`}
              style={{ textDecoration: 'none' }}
            >
              <div
                style={{
                  backgroundColor: '#171717',
                  border: '1px solid #262626',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  transition: 'transform 0.2s',
                }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
              >
                {item.poster && (
                  <img
                    src={item.poster}
                    alt={item.title}
                    style={{ width: '100%', height: '200px', objectFit: 'cover' }}
                  />
                )}
                <div style={{ padding: '16px' }}>
                  <div style={{ fontSize: '16px', fontWeight: '600', color: '#ffffff', marginBottom: '8px' }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '8px' }}>
                    {item.releaseYear}
                  </div>
                  {item.personalRating && (
                    <div style={{ fontSize: '14px', color: '#10b981', fontWeight: '600' }}>
                      Rating: {item.personalRating}/10
                    </div>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
    </>
  );
}
