'use client';

import { useMediaStore } from '@/store/mediaStore';
import { Filter, X } from 'lucide-react';
import { useState } from 'react';
import { MediaType, MediaStatus } from '@/types/media';

export function AdvancedFilters() {
  const { advancedFilter, getAllTags, collections } = useMediaStore();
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
        className="flex items-center gap-2 bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors text-sm"
      >
        <Filter className="w-4 h-4" />
        Advanced Filters
        {hasActiveFilters && <span className="w-2 h-2 bg-purple-500 rounded-full" />}
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="glass-card rounded-2xl p-6 max-w-2xl w-full my-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Advanced Filters</h2>
              <div className="flex gap-2">
                <button
                  onClick={clearFilters}
                  className="text-gray-400 hover:text-white text-sm"
                >
                  Clear All
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Type</label>
                <select
                  value={filters.type || ''}
                  onChange={(e) => setFilters({ ...filters, type: e.target.value as MediaType })}
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="">All Types</option>
                  <option value="movie">Movie</option>
                  <option value="anime">Anime</option>
                  <option value="series">Series</option>
                  <option value="game">Game</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Status</label>
                <select
                  value={filters.status || ''}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value as MediaStatus })}
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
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
                <label className="block text-sm font-medium text-gray-300 mb-2">Genre</label>
                <select
                  value={filters.genre || ''}
                  onChange={(e) => setFilters({ ...filters, genre: e.target.value })}
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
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
                <label className="block text-sm font-medium text-gray-300 mb-2">Tag</label>
                <select
                  value={filters.tag || ''}
                  onChange={(e) => setFilters({ ...filters, tag: e.target.value })}
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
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
                <label className="block text-sm font-medium text-gray-300 mb-2">Collection</label>
                <select
                  value={filters.collection || ''}
                  onChange={(e) => setFilters({ ...filters, collection: e.target.value })}
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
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
                <label className="block text-sm font-medium text-gray-300 mb-2">Rating Range</label>
                <div className="flex gap-4">
                  <div className="flex-1">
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
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="Min"
                    />
                  </div>
                  <div className="flex-1">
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
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="Max"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Year Range</label>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <input
                      type="number"
                      value={filters.year?.min || ''}
                      onChange={(e) =>
                        setFilters({
                          ...filters,
                          year: { ...filters.year, min: parseInt(e.target.value) || undefined },
                        })
                      }
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="Min"
                    />
                  </div>
                  <div className="flex-1">
                    <input
                      type="number"
                      value={filters.year?.max || ''}
                      onChange={(e) =>
                        setFilters({
                          ...filters,
                          year: { ...filters.year, max: parseInt(e.target.value) || undefined },
                        })
                      }
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="Max"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => setIsOpen(false)}
                  className="flex-1 px-6 py-3 rounded-lg bg-gray-700 text-white font-medium hover:bg-gray-600 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={applyFilters}
                  className="flex-1 px-6 py-3 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium hover:opacity-90 transition-opacity"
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
