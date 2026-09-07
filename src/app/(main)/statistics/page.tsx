'use client';

import { useMediaStore } from '@/store/mediaStore';
import { Film, Tv, Gamepad2, Star, Clock, TrendingUp, Award, BarChart3, Target, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { DataBackup } from '@/components/admin/DataBackup';
import { WatchHistoryTimeline } from '@/components/admin/WatchHistoryTimeline';
import { EnhancedStatistics } from '@/components/admin/EnhancedStatistics';

export default function StatisticsPage() {
  const { getStatistics, items } = useMediaStore();
  const stats = getStatistics();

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
    <div className="min-h-screen bg-gradient-hero pt-24 pb-12 px-4">
      <div className="max-w-7xl mx-auto">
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
            <h1 className="text-4xl md:text-5xl font-bold text-white">Statistics</h1>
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
              {items.filter((i) => i.personalRating).length > 0 
                ? (items.reduce((sum, i) => sum + (i.personalRating || 0), 0) / items.filter((i) => i.personalRating).length).toFixed(1)
                : '0'}
            </div>
            <div className="text-gray-400">
              <p className="text-sm">out of 10</p>
              <p className="text-xs">based on {items.filter((i) => i.personalRating).length} rated items</p>
            </div>
          </div>
        </motion.div>

        {/* Enhanced Statistics */}
        <EnhancedStatistics />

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
