'use client';

import { useMediaStore } from '@/store/mediaStore';
import { Film, Tv, Gamepad2, Star, Clock, TrendingUp, Award } from 'lucide-react';
import { DataBackup } from '@/components/admin/DataBackup';
import { WatchHistoryTimeline } from '@/components/admin/WatchHistoryTimeline';
import { EnhancedStatistics } from '@/components/admin/EnhancedStatistics';

export default function StatisticsPage() {
  const { items, getStatistics } = useMediaStore();
  const stats = getStatistics();

  const totalItems = items.length;
  const favorites = items.filter((i) => i.isFavorite).length;
  const completed = items.filter((i) => i.status === 'completed').length;
  
  // Calculate genre distribution
  const genreCounts: Record<string, number> = {};
  items.forEach((item) => {
    item.genres.forEach((genre) => {
      genreCounts[genre] = (genreCounts[genre] || 0) + 1;
    });
  });
  
  const topGenres = Object.entries(genreCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  // Calculate highest rated
  const ratedItems = items.filter((i) => i.personalRating && i.personalRating > 0);
  const highestRated = ratedItems.length > 0
    ? ratedItems.reduce((max, item) => (item.personalRating! > max.personalRating! ? item : max))
    : null;

  return (
    <div className="container mx-auto px-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <h1 className="text-4xl font-bold text-white">Statistics</h1>
        <DataBackup />
      </div>
      
      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Total Items"
          value={totalItems}
          icon={TrendingUp}
          color="from-purple-500 to-pink-500"
        />
        <StatCard
          title="Favorites"
          value={favorites}
          icon={Star}
          color="from-yellow-500 to-orange-500"
        />
        <StatCard
          title="Completed"
          value={completed}
          icon={Award}
          color="from-green-500 to-emerald-500"
        />
        <StatCard
          title="In Progress"
          value={items.filter((i) => i.status === 'watching' || i.status === 'playing').length}
          icon={Clock}
          color="from-blue-500 to-cyan-500"
        />
      </div>

      {/* By Type */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Movies"
          value={stats.totalMovies}
          icon={Film}
          color="from-blue-500 to-cyan-500"
        />
        <StatCard
          title="Anime"
          value={stats.totalAnime}
          icon={Tv}
          color="from-purple-500 to-pink-500"
        />
        <StatCard
          title="Series"
          value={stats.totalSeries}
          icon={Tv}
          color="from-green-500 to-emerald-500"
        />
        <StatCard
          title="Games"
          value={stats.totalGames}
          icon={Gamepad2}
          color="from-orange-500 to-red-500"
        />
      </div>

      {/* Top Genres */}
      {topGenres.length > 0 && (
        <div className="glass-card rounded-2xl p-6 mb-8">
          <h2 className="text-xl font-bold text-white mb-4">Favorite Genres</h2>
          <div className="space-y-3">
            {topGenres.map(([genre, count]) => (
              <div key={genre} className="flex items-center justify-between">
                <span className="text-gray-300">{genre}</span>
                <div className="flex items-center gap-2">
                  <div className="w-32 h-2 bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
                      style={{ width: `${(count / totalItems) * 100}%` }}
                    />
                  </div>
                  <span className="text-white font-medium">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Highest Rated */}
      {highestRated && (
        <div className="glass-card rounded-2xl p-6">
          <h2 className="text-xl font-bold text-white mb-4">Highest Rated</h2>
          <div className="flex items-center gap-4">
            {highestRated.poster ? (
              <img
                src={highestRated.poster}
                alt={highestRated.title}
                className="w-20 h-28 object-cover rounded-lg"
              />
            ) : (
              <div className="w-20 h-28 bg-gray-700 rounded-lg flex items-center justify-center">
                <Film className="w-8 h-8 text-gray-600" />
              </div>
            )}
            <div className="flex-1">
              <h3 className="text-white font-medium">{highestRated.title}</h3>
              <p className="text-gray-400 text-sm capitalize">{highestRated.type}</p>
              <div className="flex items-center gap-1 mt-2">
                <Star className="w-4 h-4 text-yellow-400 fill-current" />
                <span className="text-yellow-400 text-xl font-bold">{highestRated.personalRating}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Watch History */}
      <WatchHistoryTimeline />

      {/* Enhanced Statistics */}
      <EnhancedStatistics />
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color }: { title: string; value: number; icon: any; color: string }) {
  return (
    <div className="glass-card rounded-2xl p-6">
      <div className={`w-12 h-12 bg-gradient-to-br ${color} rounded-xl flex items-center justify-center mb-4`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <p className="text-3xl font-bold text-white mb-1">{value}</p>
      <p className="text-gray-400 text-sm">{title}</p>
    </div>
  );
}
