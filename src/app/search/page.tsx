'use client';

import { useState, useEffect } from 'react';
import { useMediaStore } from '@/store/mediaStore';
import { Search, X, Filter } from 'lucide-react';
import MediaCard from '@/components/ui/MediaCard';
import { MediaType, MediaStatus } from '@/types/media';
import { AdvancedFilters } from '@/components/admin/AdvancedFilters';

export default function SearchPage() {
  const { searchItems, items, advancedFilter } = useMediaStore();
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

  const filteredItems = items.filter((item) => {
    const matchesQuery = debouncedQuery === '' || 
      item.title.toLowerCase().includes(debouncedQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(debouncedQuery.toLowerCase()) ||
      item.genres.some((g) => g.toLowerCase().includes(debouncedQuery.toLowerCase()));
    
    const matchesType = selectedType === 'all' || item.type === selectedType;
    const matchesStatus = selectedStatus === 'all' || item.status === selectedStatus;
    
    const matchesAdvanced = Object.keys(activeAdvancedFilters).length === 0 || 
      advancedFilter({ ...activeAdvancedFilters, type: selectedType === 'all' ? undefined : selectedType, status: selectedStatus === 'all' ? undefined : selectedStatus }).includes(item);
    
    return matchesQuery && matchesType && matchesStatus && matchesAdvanced;
  });

  return (
    <div className="min-h-screen bg-[#0a0a0a] pb-12 pt-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1
            className="font-bold text-[#fafafa] mb-2 text-3xl"
            style={{ fontFamily: 'Manrope, sans-serif' }}
          >
            Search
          </h1>
          <p
            className="text-[#a3a3a3]"
            style={{ fontFamily: 'Inter, sans-serif' }}
          >
            Find your favorite movies, anime, series, and games
          </p>
        </div>
        
        {/* Search Bar - Modern Centered Design */}
        <div className="relative mb-8">
          <div className="relative max-w-2xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#737373] w-5 h-5 pointer-events-none z-10" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search..."
              className="w-full bg-[#171717] border-2 border-[#262626] rounded-2xl py-4 pl-12 pr-16 text-[#fafafa] placeholder-[#737373] focus:outline-none focus:border-[#a855f7] focus:ring-4 focus:ring-[#a855f7]/20 transition-all text-lg"
              style={{ fontFamily: 'Inter, sans-serif' }}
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
                  zIndex: 20
                }}
                title="Clear search"
              >
                <X style={{ width: '20px', height: '20px' }} />
              </button>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-8">
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-[#737373]" />
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value as MediaType | 'all')}
              className="bg-[#171717] border border-[#262626] rounded-lg px-4 py-2 text-[#fafafa] focus:outline-none focus:ring-2 focus:ring-[#a855f7]"
              style={{ fontFamily: 'Inter, sans-serif' }}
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
            className="bg-[#171717] border border-[#262626] rounded-lg px-4 py-2 text-[#fafafa] focus:outline-none focus:ring-2 focus:ring-[#a855f7]"
            style={{ fontFamily: 'Inter, sans-serif' }}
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
        <div className="mb-4">
          <p
            className="text-[#a3a3a3] text-sm"
            style={{ fontFamily: 'Inter, sans-serif' }}
          >
            {filteredItems.length} {filteredItems.length === 1 ? 'result' : 'results'}
          </p>
        </div>

        {filteredItems.length === 0 ? (
          <div className="text-center py-20">
            <Search className="w-16 h-16 text-[#737373] mx-auto mb-4" />
            <p
              className="text-[#a3a3a3] mb-4"
              style={{ fontFamily: 'Inter, sans-serif' }}
            >
              No results found.
            </p>
            <p
              className="text-[#737373] text-sm"
              style={{ fontFamily: 'Inter, sans-serif' }}
            >
              Try adjusting your search or filters.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-[repeat(auto-fill,minmax(70px,90px))] gap-2 sm:gap-2 justify-start">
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
