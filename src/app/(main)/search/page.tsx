'use client';

import { useState } from 'react';
import { useMediaStore } from '@/store/mediaStore';
import { Search, X, Filter } from 'lucide-react';
import { MediaCard } from '@/components/media/MediaCard';
import { MediaType, MediaStatus } from '@/types/media';
import { AdvancedFilters } from '@/components/admin/AdvancedFilters';

export default function SearchPage() {
  const { searchItems, items, advancedFilter } = useMediaStore();
  const [query, setQuery] = useState('');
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

  const filteredItems = items.filter((item) => {
    const matchesQuery = query === '' || 
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.description.toLowerCase().includes(query.toLowerCase()) ||
      item.genres.some((g) => g.toLowerCase().includes(query.toLowerCase()));
    
    const matchesType = selectedType === 'all' || item.type === selectedType;
    const matchesStatus = selectedStatus === 'all' || item.status === selectedStatus;
    
    // Apply advanced filters if any are set
    const matchesAdvanced = Object.keys(activeAdvancedFilters).length === 0 || 
      advancedFilter({ ...activeAdvancedFilters, type: selectedType === 'all' ? undefined : selectedType, status: selectedStatus === 'all' ? undefined : selectedStatus }).includes(item);
    
    return matchesQuery && matchesType && matchesStatus && matchesAdvanced;
  });

  return (
    <div className="container mx-auto px-4">
      <h1 className="text-4xl font-bold text-white mb-8">Search</h1>
      
      {/* Search Bar */}
      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search movies, anime, series, games..."
          className="w-full bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-full py-4 pl-12 pr-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-8">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-gray-400" />
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value as MediaType | 'all')}
            className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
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
          className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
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
        <p className="text-gray-400">
          {filteredItems.length} {filteredItems.length === 1 ? 'result' : 'results'}
        </p>
      </div>

      {filteredItems.length === 0 ? (
        <div className="text-center py-20">
          <Search className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 mb-4">No results found.</p>
          <p className="text-gray-500 text-sm">Try adjusting your search or filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {filteredItems.map((item) => (
            <MediaCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
