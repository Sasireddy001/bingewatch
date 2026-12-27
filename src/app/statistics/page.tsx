'use client';

import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { Film, Tv, Gamepad2, Star, Clock, TrendingUp, Award, BarChart3, Target, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { useMemo } from 'react';
import { DataBackup } from '@/components/admin/DataBackup';
import { WatchHistoryTimeline } from '@/components/admin/WatchHistoryTimeline';
// import { EnhancedStatistics } from '@/components/admin/EnhancedStatistics';

export default function StatisticsPage() {
  const { getStatistics, items } = useMediaStoreV2();
  const stats = getStatistics();

  // Calculate additional stats with memoization
  const { ratedItems, averageRating, ratingDistribution, topGenres, totalWatchTime } = useMemo(() => {
    const ratedItems = items.filter((i) => i.personalRating);
    const averageRating = ratedItems.length > 0
      ? (ratedItems.reduce((sum, i) => sum + (i.personalRating || 0), 0) / ratedItems.length).toFixed(1)
      : '0';

    // Rating distribution
    const ratingDistribution = [0, 0, 0, 0, 0]; // 0-2, 2-4, 4-6, 6-8, 8-10
    ratedItems.forEach((item) => {
      const rating = item.personalRating || 0;
      if (rating <= 2) ratingDistribution[0]++;
      else if (rating <= 4) ratingDistribution[1]++;
      else if (rating <= 6) ratingDistribution[2]++;
      else if (rating <= 8) ratingDistribution[3]++;
      else ratingDistribution[4]++;
    });

    // Top genres
    const genreCounts: Record<string, number> = {};
    items.forEach((item) => {
      (item.genres || []).forEach((genre) => {
        genreCounts[genre] = (genreCounts[genre] || 0) + 1;
      });
    });
    const topGenres = Object.entries(genreCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    // Estimated watch time (rough calculation)
    const moviesRuntime = items.filter(i => i.type === 'movie').reduce((sum, i) => sum + (i.runtime || 0), 0);
    const seriesEpisodes = items.filter(i => i.type === 'series').reduce((sum, i) => sum + (i.providerMetadata?.episodes || 0), 0);
    const animeEpisodes = items.filter(i => i.type === 'anime').reduce((sum, i) => sum + (i.providerMetadata?.episodes || 0), 0);
    const totalWatchTime = (moviesRuntime + (seriesEpisodes + animeEpisodes) * 24) / 60; // in hours

    return { ratedItems, averageRating, ratingDistribution, topGenres, totalWatchTime };
  }, [items]);

  const statCards = [
    { label: 'Total Items', value: items.length, icon: BarChart3, color: 'from-purple-500 to-pink-500' },
    { label: 'Movies', value: stats.totalMovies, icon: Film, color: 'from-blue-500 to-cyan-500' },
    { label: 'Anime', value: stats.totalAnime, icon: Tv, color: 'from-purple-500 to-pink-500' },
    { label: 'Series', value: stats.totalSeries, icon: Tv, color: 'from-green-500 to-emerald-500' },
    { label: 'Games', value: stats.totalGames, icon: Gamepad2, color: 'from-orange-500 to-red-500' },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
      },
    },
  };

  return (
    <div className="min-h-screen bg-gradient-hero pb-12">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <div className="flex items-center gap-3 mb-4">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            >
              <BarChart3 className="w-8 h-8 text-purple-400" />
            </motion.div>
            <h1 className="h1 text-white">Statistics</h1>
          </div>
          <p className="text-gray-400 text-lg">Your entertainment consumption analytics</p>
        </motion.div>

        {/* Statistics Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12"
        >
          {statCards.map((card, index) => (
            <motion.div
              key={card.label}
              variants={itemVariants}
              className="stat-card glass-card"
            >
              <div className={`w-12 h-12 bg-gradient-to-br ${card.color} rounded-xl flex items-center justify-center mx-auto mb-4`}>
                <card.icon className="w-6 h-6 text-white" />
              </div>
              <p className="text-3xl font-bold text-white mb-1">{card.value}</p>
              <p className="text-gray-400 text-sm">{card.label}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Average Rating */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card rounded-3xl p-8 mb-12"
        >
          <div className="flex items-center gap-3 mb-6">
            <Target className="w-6 h-6 text-purple-400" />
            <h2 className="text-2xl font-bold text-white">Average Rating</h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-6xl font-bold text-gradient">
              {averageRating}
            </div>
            <div className="text-gray-400">
              <p className="text-sm">out of 10</p>
              <p className="text-xs">based on {ratedItems.length} rated items</p>
            </div>
          </div>
        </motion.div>

        {/* Rating Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card rounded-3xl p-8 mb-12"
        >
          <div className="flex items-center gap-3 mb-6">
            <Star className="w-6 h-6 text-yellow-400" />
            <h2 className="text-2xl font-bold text-white">Rating Distribution</h2>
          </div>
          <div className="space-y-3">
            {ratingDistribution.map((count, index) => {
              const range = ['0-2', '2-4', '4-6', '6-8', '8-10'][index];
              const maxCount = Math.max(...ratingDistribution);
              const percentage = maxCount > 0 ? (count / maxCount) * 100 : 0;
              return (
                <div key={range} className="flex items-center gap-4">
                  <span className="text-gray-400 text-sm w-12">{range}</span>
                  <div className="flex-1 h-4 bg-gray-700 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="text-white text-sm w-8">{count}</span>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Top Genres */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-card rounded-3xl p-8 mb-12"
        >
          <div className="flex items-center gap-3 mb-6">
            <TrendingUp className="w-6 h-6 text-green-400" />
            <h2 className="text-2xl font-bold text-white">Top 5 Genres</h2>
          </div>
          <div className="space-y-3">
            {topGenres.map(([genre, count], index) => (
              <div key={genre} className="flex items-center gap-4">
                <span className="text-white text-sm flex-1">{genre}</span>
                <div className="flex-1 h-4 bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-green-500 to-emerald-500 transition-all duration-500"
                    style={{ width: `${(count / topGenres[0][1]) * 100}%` }}
                  />
                </div>
                <span className="text-white text-sm w-8">{count}</span>
              </div>
            ))}
            {topGenres.length === 0 && (
              <p className="text-gray-400 text-sm">No genres data available</p>
            )}
          </div>
        </motion.div>

        {/* Estimated Watch Time */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="glass-card rounded-3xl p-8 mb-12"
        >
          <div className="flex items-center gap-3 mb-6">
            <Clock className="w-6 h-6 text-blue-400" />
            <h2 className="text-2xl font-bold text-white">Estimated Watch Time</h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-6xl font-bold text-gradient">
              {totalWatchTime.toFixed(0)}
            </div>
            <div className="text-gray-400">
              <p className="text-sm">hours</p>
              <p className="text-xs">based on runtime and episodes</p>
            </div>
          </div>
        </motion.div>

        {/* Enhanced Statistics */}
        {/* <EnhancedStatistics /> */}

        {/* Watch History */}
        <WatchHistoryTimeline />

        {/* Data Backup */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-card rounded-3xl p-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <Zap className="w-6 h-6 text-yellow-400" />
            <h2 className="text-2xl font-bold text-white">Data Management</h2>
          </div>
          <DataBackup />
        </motion.div>
      </div>
    </div>
  );
}
