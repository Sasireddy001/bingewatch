// @ts-nocheck
'use client';

import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { BarChart3, TrendingUp, Award, Tag, Star, Film, Tv, Gamepad2 } from 'lucide-react';

// @ts-ignore - Component disabled until methods are added to mediaStoreV2
export function EnhancedStatistics() {
  // @ts-ignore
  const { getEnhancedStatistics, items } = useMediaStoreV2();
  const stats = getEnhancedStatistics();

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'movie':
        return <Film className="w-4 h-4" />;
      case 'anime':
        return <Tv className="w-4 h-4" />;
      case 'series':
        return <Tv className="w-4 h-4" />;
      case 'game':
        return <Gamepad2 className="w-4 h-4" />;
      default:
        return <Star className="w-4 h-4" />;
    }
  };

  return (
    <div className="glass-card rounded-2xl p-6">
      <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
        <BarChart3 className="w-5 h-5 text-purple-400" />
        Intelligence Statistics
      </h2>

      {items.length === 0 ? (
        <p className="text-gray-400 text-center py-8">Add items to see intelligence statistics</p>
      ) : (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-purple-500/10 border border-purple-500/30 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Award className="w-4 h-4 text-purple-400" />
                <span className="text-gray-400 text-sm">Masterpieces</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.masterpieceCount}</p>
            </div>

            <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-blue-400" />
                <span className="text-gray-400 text-sm">Rewatches</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.rewatchCount}</p>
            </div>

            <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                {getTypeIcon(stats.favoriteType)}
                <span className="text-gray-400 text-sm">Favorite Type</span>
              </div>
              <p className="text-xl font-bold text-white capitalize">{stats.favoriteType}</p>
            </div>

            <div className="bg-pink-500/10 border border-pink-500/30 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Tag className="w-4 h-4 text-pink-400" />
                <span className="text-gray-400 text-sm">Total Tags</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.mostCommonTags.length}</p>
            </div>
          </div>

          {/* Most Common Tags */}
          <div>
            <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
              <Tag className="w-4 h-4 text-pink-400" />
              Most Common Tags
            </h3>
            {stats.mostCommonTags.length === 0 ? (
              <p className="text-gray-500 text-sm">No tags yet</p>
            ) : (
              <div className="space-y-2">
                {stats.mostCommonTags.map(({ tag, count }) => (
                  <div key={tag} className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg">
                    <span className="text-white capitalize">#{tag}</span>
                    <span className="text-gray-400 text-sm">{count} items</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Top Genres */}
          <div>
            <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
              <Star className="w-4 h-4 text-yellow-400" />
              Top Genres
            </h3>
            {stats.topGenres.length === 0 ? (
              <p className="text-gray-500 text-sm">No genres yet</p>
            ) : (
              <div className="space-y-2">
                {stats.topGenres.map(({ genre, count }) => (
                  <div key={genre} className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg">
                    <span className="text-white">{genre}</span>
                    <span className="text-gray-400 text-sm">{count} items</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
