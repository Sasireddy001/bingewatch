'use client';

import { useMediaStore } from '@/store/mediaStore';
import { Film, Filter } from 'lucide-react';
import { motion } from 'framer-motion';
import { MediaCard } from '@/components/media/MediaCard';
import { useState } from 'react';

export default function MoviesPage() {
  const { items, filterByType } = useMediaStore();
  const movies = filterByType('movie');
  const [sortBy, setSortBy] = useState<'recent' | 'rating' | 'title'>('recent');

  const sortedMovies = [...movies].sort((a, b) => {
    switch (sortBy) {
      case 'rating':
        return (b.personalRating || 0) - (a.personalRating || 0);
      case 'title':
        return a.title.localeCompare(b.title);
      case 'recent':
      default:
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
  });

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.4,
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
              <Film className="w-8 h-8 text-blue-400" />
            </motion.div>
            <h1 className="text-4xl md:text-5xl font-bold text-white">Movies</h1>
          </div>
          <p className="text-gray-400 text-lg">Your movie collection</p>
        </motion.div>

        {/* Sort Options */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex items-center gap-4 mb-8"
        >
          <div className="flex items-center gap-2 text-gray-400">
            <Filter className="w-5 h-5" />
            <span className="text-sm">Sort by:</span>
          </div>
          <div className="flex gap-2">
            {[
              { value: 'recent' as const, label: 'Recent' },
              { value: 'rating' as const, label: 'Rating' },
              { value: 'title' as const, label: 'Title' },
            ].map((option) => (
              <button
                key={option.value}
                onClick={() => setSortBy(option.value)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  sortBy === option.value
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                    : 'bg-white/10 text-gray-400 hover:bg-white/20'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </motion.div>

        {movies.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <div className="glass-card rounded-3xl p-16 max-w-2xl mx-auto">
              <Film className="w-20 h-20 text-gray-600 mx-auto mb-6" />
              <h2 className="text-3xl font-bold text-white mb-4">No movies yet</h2>
              <p className="text-gray-400 mb-8">
                Start adding your favorite movies to build your collection.
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6"
          >
            {sortedMovies.map((item) => (
              <motion.div key={item.id} variants={itemVariants}>
                <MediaCard item={item} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
