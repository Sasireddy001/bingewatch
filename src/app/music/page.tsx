'use client';

import { useState, useMemo } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import Link from 'next/link';

export default function MusicPage() {
  const { items, isLoading, error } = useMediaStoreV2();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('year-desc');
  const [filterLanguage, setFilterLanguage] = useState('');
  const [filterArtist, setFilterArtist] = useState('');
  const [filterAlbum, setFilterAlbum] = useState('');

  // Get unique values for filters
  const uniqueLanguages = useMemo(() => {
    const languages = new Set(items
      .filter(item => item.type === 'music' && item.language)
      .map(item => item.language));
    return Array.from(languages).sort();
  }, [items]);

  const uniqueArtists = useMemo(() => {
    const artists = new Set(items
      .filter(item => item.type === 'music' && item.artistName)
      .map(item => item.artistName));
    return Array.from(artists).sort();
  }, [items]);

  const uniqueAlbums = useMemo(() => {
    const albums = new Set(items
      .filter(item => item.type === 'music' && item.albumName)
      .map(item => item.albumName));
    return Array.from(albums).sort();
  }, [items]);

  const music = useMemo(() => {
    let filtered = items.filter(item => item.type === 'music');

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

    // Artist filter
    if (filterArtist) {
      filtered = filtered.filter(item => item.artistName === filterArtist);
    }

    // Album filter
    if (filterAlbum) {
      filtered = filtered.filter(item => item.albumName === filterAlbum);
    }

    // Sorting
    const sorted = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'year-desc':
          return (b.releaseYear || 0) - (a.releaseYear || 0);
        case 'year-asc':
          return (a.releaseYear || 0) - (b.releaseYear || 0);
        case 'title-asc':
          return a.title.localeCompare(b.title);
        case 'title-desc':
          return b.title.localeCompare(a.title);
        case 'album-asc':
          return (a.albumName || '').localeCompare(b.albumName || '');
        case 'album-desc':
          return (b.albumName || '').localeCompare(a.albumName || '');
        default:
          return 0;
      }
    });

    return sorted;
  }, [items, searchQuery, sortBy, filterLanguage, filterArtist, filterAlbum]);

  if (isLoading) {
    return <div style={{ padding: '24px', color: '#9ca3af' }}>Loading...</div>;
  }

  if (error) {
    return <div style={{ padding: '24px', color: '#ef4444' }}>Error: {error}</div>;
  }

  return (
    <div style={{ padding: '24px' }}>
      <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', marginBottom: '16px', fontFamily: 'Inter, sans-serif' }}>
        Music
      </h1>
      <p style={{ color: '#9ca3af', marginBottom: '24px', fontFamily: 'Inter, sans-serif' }}>
        {music.length} music tracks
      </p>

      {/* Search and Filters */}
      <div style={{ 
        backgroundColor: '#1a1a1a', 
        border: '1px solid #333333', 
        borderRadius: '12px', 
        padding: '20px', 
        marginBottom: '24px' 
      }}>
        <input
          type="text"
          placeholder="Search music..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            width: '100%',
            padding: '12px',
            marginBottom: '16px',
            backgroundColor: '#262626',
            border: '1px solid #333333',
            color: '#ffffff',
            borderRadius: '8px',
            outline: 'none',
            fontSize: '14px',
            fontFamily: 'Inter, sans-serif',
          }}
        />

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
          {/* Sort */}
          <div>
            <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>
              Sort By
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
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
              <option value="year-desc">Year (Newest First)</option>
              <option value="year-asc">Year (Oldest First)</option>
              <option value="title-asc">Title (A-Z)</option>
              <option value="title-desc">Title (Z-A)</option>
              <option value="album-asc">Album (A-Z)</option>
              <option value="album-desc">Album (Z-A)</option>
            </select>
          </div>

          {/* Language Filter */}
          <div>
            <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>
              Language
            </label>
            <select
              value={filterLanguage}
              onChange={(e) => setFilterLanguage(e.target.value)}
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
              <option value="">All Languages</option>
              {uniqueLanguages.map(lang => (
                <option key={lang} value={lang}>{lang}</option>
              ))}
            </select>
          </div>

          {/* Artist/Singer Filter */}
          <div>
            <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>
              Artist / Singer
            </label>
            <select
              value={filterArtist}
              onChange={(e) => setFilterArtist(e.target.value)}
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
              <option value="">All Artists</option>
              {uniqueArtists.map(artist => (
                <option key={artist} value={artist}>{artist}</option>
              ))}
            </select>
          </div>

          {/* Album Filter */}
          <div>
            <label style={{ display: 'block', color: '#ffffff', marginBottom: '8px', fontWeight: '600', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>
              Album
            </label>
            <select
              value={filterAlbum}
              onChange={(e) => setFilterAlbum(e.target.value)}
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
              <option value="">All Albums</option>
              {uniqueAlbums.map(album => (
                <option key={album} value={album}>{album}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Clear Filters Button */}
        {(filterLanguage || filterArtist || filterAlbum || sortBy !== 'year-desc') && (
          <button
            onClick={() => {
              setFilterLanguage('');
              setFilterArtist('');
              setFilterAlbum('');
              setSortBy('year-desc');
            }}
            style={{
              marginTop: '16px',
              padding: '10px 20px',
              backgroundColor: '#262626',
              border: '1px solid #333333',
              color: '#ffffff',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600',
              fontFamily: 'Inter, sans-serif',
              transition: 'background-color 0.2s',
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#333333'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#262626'}
          >
            Clear Filters
          </button>
        )}
      </div>

      {music.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '64px 24px', color: '#9ca3af' }}>
          No music found
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
          {music.map((item) => (
            <Link
              key={item.id}
              href={`/music/${item.id}`}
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
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
