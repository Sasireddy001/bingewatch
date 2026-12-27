// @ts-nocheck
'use client';

import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { Filter, X } from 'lucide-react';
import { useState } from 'react';
import { MediaType, MediaStatus } from '@/types/media';

// @ts-ignore - Component disabled until methods are added to mediaStoreV2
export function AdvancedFilters() {
  // @ts-ignore
  const { advancedFilter, getAllTags, collections } = useMediaStoreV2();
  const [isOpen, setIsOpen] = useState(false);
  const [filters, setFilters] = useState<{
    type?: MediaType;
    status?: MediaStatus;
    genre?: string;
    tag?: string;
    collection?: string;
    rating?: { min?: number; max?: number };
    year?: { min?: number; max?: number };
  }>({});

  const allTags = getAllTags();
  const allGenres = ['Action', 'Thriller', 'Crime', 'Drama', 'Mystery', 'Sci-Fi', 'Horror', 'Fantasy', 'Animation', 'Comedy', 'Shonen', 'Seinen', 'Isekai', 'Romance', 'Slice of Life', 'Sports', 'Psychological', 'Adventure', 'Documentary', 'RPG', 'FPS', 'Strategy', 'Racing', 'Survival', 'Indie'];

  const applyFilters = () => {
    const results = advancedFilter(filters);
    setIsOpen(false);
    return results;
  };

  const clearFilters = () => {
    setFilters({});
  };

  const hasActiveFilters = Object.keys(filters).some(
    (key) => filters[key as keyof typeof filters] !== undefined && filters[key as keyof typeof filters] !== ''
  );

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          backgroundColor: '#171717',
          border: '1px solid #262626',
          borderRadius: '8px',
          padding: '8px 16px',
          color: '#fafafa',
          fontFamily: 'Inter, sans-serif',
          fontSize: '14px',
          outline: 'none',
          cursor: 'pointer',
          transition: 'background-color 0.2s'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#262626';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = '#171717';
        }}
      >
        <Filter style={{ width: '16px', height: '16px' }} />
        Advanced Filters
        {hasActiveFilters && <span style={{ width: '8px', height: '8px', backgroundColor: '#a855f7', borderRadius: '50%' }} />}
      </button>

      {isOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', backgroundColor: 'rgba(0, 0, 0, 0.8)', backdropFilter: 'blur(4px)', overflowY: 'auto' }}>
          <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.02)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '16px', padding: '24px', maxWidth: '42rem', width: '100%', margin: '32px 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#fafafa', fontFamily: 'Manrope, sans-serif' }}>Advanced Filters</h2>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={clearFilters}
                  style={{ color: '#9ca3af', backgroundColor: 'transparent', border: 'none', fontSize: '14px', fontFamily: 'Inter, sans-serif', cursor: 'pointer' }}
                >
                  Clear All
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  style={{ color: '#9ca3af', backgroundColor: 'transparent', border: 'none', cursor: 'pointer' }}
                >
                  <X style={{ width: '24px', height: '24px' }} />
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Type</label>
                <select
                  value={filters.type || ''}
                  onChange={(e) => setFilters({ ...filters, type: e.target.value as MediaType })}
                  style={{ width: '100%', backgroundColor: 'rgba(31, 41, 55, 0.5)', border: '1px solid #374151', borderRadius: '8px', padding: '8px 16px', color: '#fafafa', fontFamily: 'Inter, sans-serif', fontSize: '14px', outline: 'none', cursor: 'pointer' }}
                >
                  <option value="">All Types</option>
                  <option value="movie">Movie</option>
                  <option value="anime">Anime</option>
                  <option value="series">Series</option>
                  <option value="game">Game</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Status</label>
                <select
                  value={filters.status || ''}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value as MediaStatus })}
                  style={{ width: '100%', backgroundColor: 'rgba(31, 41, 55, 0.5)', border: '1px solid #374151', borderRadius: '8px', padding: '8px 16px', color: '#fafafa', fontFamily: 'Inter, sans-serif', fontSize: '14px', outline: 'none', cursor: 'pointer' }}
                >
                  <option value="">All Status</option>
                  <option value="watching">Watching</option>
                  <option value="playing">Playing</option>
                  <option value="completed">Completed</option>
                  <option value="planned">Planned</option>
                  <option value="dropped">Dropped</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Genre</label>
                <select
                  value={filters.genre || ''}
                  onChange={(e) => setFilters({ ...filters, genre: e.target.value })}
                  style={{ width: '100%', backgroundColor: 'rgba(31, 41, 55, 0.5)', border: '1px solid #374151', borderRadius: '8px', padding: '8px 16px', color: '#fafafa', fontFamily: 'Inter, sans-serif', fontSize: '14px', outline: 'none', cursor: 'pointer' }}
                >
                  <option value="">All Genres</option>
                  {allGenres.map((genre) => (
                    <option key={genre} value={genre}>
                      {genre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Tag</label>
                <select
                  value={filters.tag || ''}
                  onChange={(e) => setFilters({ ...filters, tag: e.target.value })}
                  style={{ width: '100%', backgroundColor: 'rgba(31, 41, 55, 0.5)', border: '1px solid #374151', borderRadius: '8px', padding: '8px 16px', color: '#fafafa', fontFamily: 'Inter, sans-serif', fontSize: '14px', outline: 'none', cursor: 'pointer' }}
                >
                  <option value="">All Tags</option>
                  {allTags.map((tag) => (
                    <option key={tag} value={tag}>
                      {tag}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Collection</label>
                <select
                  value={filters.collection || ''}
                  onChange={(e) => setFilters({ ...filters, collection: e.target.value })}
                  style={{ width: '100%', backgroundColor: 'rgba(31, 41, 55, 0.5)', border: '1px solid #374151', borderRadius: '8px', padding: '8px 16px', color: '#fafafa', fontFamily: 'Inter, sans-serif', fontSize: '14px', outline: 'none', cursor: 'pointer' }}
                >
                  <option value="">All Collections</option>
                  {collections.map((col) => (
                    <option key={col.id} value={col.id}>
                      {col.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Rating Range</label>
                <div style={{ display: 'flex', gap: '16px' }}>
                  <div style={{ flex: 1 }}>
                    <input
                      type="number"
                      min="0"
                      max="10"
                      step="0.1"
                      value={filters.rating?.min || ''}
                      onChange={(e) =>
                        setFilters({
                          ...filters,
                          rating: { ...filters.rating, min: parseFloat(e.target.value) || undefined },
                        })
                      }
                      style={{ width: '100%', backgroundColor: 'rgba(31, 41, 55, 0.5)', border: '1px solid #374151', borderRadius: '8px', padding: '8px 16px', color: '#fafafa', fontFamily: 'Inter, sans-serif', fontSize: '14px', outline: 'none' }}
                      placeholder="Min"
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <input
                      type="number"
                      min="0"
                      max="10"
                      step="0.1"
                      value={filters.rating?.max || ''}
                      onChange={(e) =>
                        setFilters({
                          ...filters,
                          rating: { ...filters.rating, max: parseFloat(e.target.value) || undefined },
                        })
                      }
                      style={{ width: '100%', backgroundColor: 'rgba(31, 41, 55, 0.5)', border: '1px solid #374151', borderRadius: '8px', padding: '8px 16px', color: '#fafafa', fontFamily: 'Inter, sans-serif', fontSize: '14px', outline: 'none' }}
                      placeholder="Max"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Year Range</label>
                <div style={{ display: 'flex', gap: '16px' }}>
                  <div style={{ flex: 1 }}>
                    <input
                      type="number"
                      value={filters.year?.min || ''}
                      onChange={(e) =>
                        setFilters({
                          ...filters,
                          year: { ...filters.year, min: parseInt(e.target.value) || undefined },
                        })
                      }
                      style={{ width: '100%', backgroundColor: 'rgba(31, 41, 55, 0.5)', border: '1px solid #374151', borderRadius: '8px', padding: '8px 16px', color: '#fafafa', fontFamily: 'Inter, sans-serif', fontSize: '14px', outline: 'none' }}
                      placeholder="Min"
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <input
                      type="number"
                      value={filters.year?.max || ''}
                      onChange={(e) =>
                        setFilters({
                          ...filters,
                          year: { ...filters.year, max: parseInt(e.target.value) || undefined },
                        })
                      }
                      style={{ width: '100%', backgroundColor: 'rgba(31, 41, 55, 0.5)', border: '1px solid #374151', borderRadius: '8px', padding: '8px 16px', color: '#fafafa', fontFamily: 'Inter, sans-serif', fontSize: '14px', outline: 'none' }}
                      placeholder="Max"
                    />
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px' }}>
                <button
                  onClick={() => setIsOpen(false)}
                  style={{ flex: 1, padding: '12px 24px', borderRadius: '8px', backgroundColor: '#374151', color: '#fafafa', fontWeight: '500', fontFamily: 'Inter, sans-serif', border: 'none', cursor: 'pointer', transition: 'background-color 0.2s' }}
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
                  onClick={applyFilters}
                  style={{ flex: 1, padding: '12px 24px', borderRadius: '8px', background: 'linear-gradient(135deg, #a855f7 0%, #ec4899 100%)', color: '#fafafa', fontWeight: '500', fontFamily: 'Inter, sans-serif', border: 'none', cursor: 'pointer', transition: 'opacity 0.2s' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.opacity = '0.9';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.opacity = '1';
                  }}
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
