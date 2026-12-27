'use client';

import { useState, useEffect, useMemo } from 'react';
import { useMediaStore } from '@/store/mediaStore';
import { Search, X, Filter } from 'lucide-react';
import MediaCard from '@/components/ui/MediaCard';
import { MediaType, MediaStatus } from '@/types/media';
import { AdvancedFilters } from '@/components/admin/AdvancedFilters';

export default function SearchPage() {
  const { searchItems, items, advancedFilter } = useMediaStore();
  const [isMounted, setIsMounted] = useState(false);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [selectedType, setSelectedType] = useState<MediaType | 'all'>('all');
  const [selectedStatus, setSelectedStatus] = useState<MediaStatus | 'all'>('all');
  const [activeAdvancedFilters, setActiveAdvancedFilters] = useState<{
    type?: MediaType;
    status?: MediaStatus;
    genre?: string;
    tag?: string;
    collection?: string;
    rating?: { min?: number; max?: number };
    year?: { min?: number; max?: number };
  }>({});

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  // Prevent hydration mismatch
  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return null;
  }

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesQuery = debouncedQuery === '' ||
        item.title.toLowerCase().includes(debouncedQuery.toLowerCase()) ||
        (item.description || '').toLowerCase().includes(debouncedQuery.toLowerCase()) ||
        (item.genres || []).some((g) => g.toLowerCase().includes(debouncedQuery.toLowerCase()));

      const matchesType = selectedType === 'all' || item.type === selectedType;
      const matchesStatus = selectedStatus === 'all' || item.status === selectedStatus;

      const matchesAdvanced = Object.keys(activeAdvancedFilters).length === 0 ||
        advancedFilter({ ...activeAdvancedFilters, type: selectedType === 'all' ? undefined : selectedType, status: selectedStatus === 'all' ? undefined : selectedStatus }).includes(item);

      return matchesQuery && matchesType && matchesStatus && matchesAdvanced;
    });
  }, [items, debouncedQuery, selectedType, selectedStatus, activeAdvancedFilters, advancedFilter]);

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0a0a0a', paddingBottom: '48px', paddingTop: 'clamp(64px, 8vw, 96px)' }}>
      <div style={{ maxWidth: '1600px', margin: '0 auto', padding: '0 16px' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <h1
            style={{
              fontWeight: 'bold',
              color: '#fafafa',
              marginBottom: '8px',
              fontSize: 'clamp(24px, 3.5vw, 30px)',
              fontFamily: 'Inter, sans-serif'
            }}
          >
            Search
          </h1>
          <p
            style={{
              color: '#a3a3a3',
              fontFamily: 'Inter, sans-serif'
            }}
          >
            Find your favorite movies, anime, series, and games
          </p>
        </div>
        
        {/* Search Bar - Netflix/Amazon Style */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ position: 'relative', maxWidth: '48rem', margin: '0 auto' }}>
            <Search 
              style={{ 
                position: 'absolute',
                left: '16px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: query ? '#737373' : '#a3a3a3',
                width: '20px',
                height: '20px',
                pointerEvents: 'none',
                zIndex: 10,
                opacity: query ? 0.3 : 1,
                transition: 'opacity 0.2s'
              }} 
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search..."
              style={{
                width: '100%',
                backgroundColor: '#171717',
                border: '2px solid #262626',
                borderRadius: '12px',
                padding: '16px 48px 16px 48px',
                color: '#fafafa',
                fontSize: '16px',
                fontFamily: 'Inter, sans-serif',
                outline: 'none',
                transition: 'border-color 0.2s, box-shadow 0.2s'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#a855f7';
                e.target.style.boxShadow = '0 0 0 4px rgba(168, 85, 247, 0.2)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#262626';
                e.target.style.boxShadow = 'none';
              }}
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                style={{
                  position: 'absolute',
                  right: '16px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#737373',
                  backgroundColor: 'transparent',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px',
                  cursor: 'pointer',
                  zIndex: 20,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                title="Clear search"
              >
                <X style={{ width: '20px', height: '20px' }} />
              </button>
            )}
          </div>
        </div>

        {/* Filters - Netflix/Amazon Style */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '32px', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Filter style={{ width: '20px', height: '20px', color: '#737373' }} />
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value as MediaType | 'all')}
              style={{
                backgroundColor: '#171717',
                border: '1px solid #262626',
                borderRadius: '8px',
                padding: '8px 16px',
                color: '#fafafa',
                fontFamily: 'Inter, sans-serif',
                fontSize: '14px',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="all">All Types</option>
              <option value="movie">Movies</option>
              <option value="anime">Anime</option>
              <option value="series">Series</option>
              <option value="game">Games</option>
            </select>
          </div>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value as MediaStatus | 'all')}
            style={{
              backgroundColor: '#171717',
              border: '1px solid #262626',
              borderRadius: '8px',
              padding: '8px 16px',
              color: '#fafafa',
              fontFamily: 'Inter, sans-serif',
              fontSize: '14px',
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            <option value="all">All Status</option>
            <option value="watching">Watching</option>
            <option value="playing">Playing</option>
            <option value="completed">Completed</option>
            <option value="planned">Planned</option>
            <option value="dropped">Dropped</option>
          </select>

          <AdvancedFilters />
        </div>

        {/* Results */}
        <div style={{ marginBottom: '16px' }}>
          <p
            style={{
              color: '#a3a3a3',
              fontSize: '14px',
              fontFamily: 'Inter, sans-serif'
            }}
          >
            {filteredItems.length} {filteredItems.length === 1 ? 'result' : 'results'}
          </p>
        </div>

        {filteredItems.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <Search style={{ width: '64px', height: '64px', color: '#737373', margin: '0 auto 16px' }} />
            <p
              style={{
                color: '#a3a3a3',
                marginBottom: '16px',
                fontFamily: 'Inter, sans-serif'
              }}
            >
              No results found.
            </p>
            <p
              style={{
                color: '#737373',
                fontSize: '14px',
                fontFamily: 'Inter, sans-serif'
              }}
            >
              Try adjusting your search or filters.
            </p>
          </div>
        ) : (
          <div data-grid="media" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '16px', justifyContent: 'start' }}>
            {filteredItems.map((item) => (
              <MediaCard
                key={item.id}
                id={item.id}
                title={item.title}
                poster={item.poster}
                banner={item.banner}
                type={item.type}
                rating={item.personalRating}
                year={item.releaseYear}
                whyItMattered={item.whyItMattered}
                collections={item.collections}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
