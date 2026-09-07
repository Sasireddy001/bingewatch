'use client';

import { useMediaStore } from '@/store/mediaStore';
import { motion } from 'framer-motion';
import Hero from '@/components/home/Hero';
import MediaCard from '@/components/ui/MediaCard';
import { Film, Tv, Gamepad2, Star, Award } from 'lucide-react';

export default function HomePage() {
  const { items, getStatistics, filterByStatus, filterByType } = useMediaStore();
  const stats = getStatistics();
  
  const recentlyAdded = items.slice(-6).reverse();
  const favorites = items.filter((item) => item.isFavorite).slice(0, 6);
  const masterpieces = items.filter((item) => item.personalRating && item.personalRating >= 9).slice(0, 6);

  const statCards = [
    { label: 'Movies', value: stats.totalMovies, icon: Film },
    { label: 'Anime', value: stats.totalAnime, icon: Tv },
    { label: 'Series', value: stats.totalSeries, icon: Tv },
    { label: 'Games', value: stats.totalGames, icon: Gamepad2 },
  ];

  return (
    <div className="min-h-screen bg-black">
      {/* Hero Section */}
      <Hero />

      {/* Statistics */}
      <section className="py-16 px-4 bg-black/50 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {statCards.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * index }}
                  className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm"
                >
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-3xl font-bold text-white mb-1">{stat.value}</div>
                  <div className="text-sm text-gray-400">{stat.label}</div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Masterpieces */}
      {masterpieces.length > 0 && (
        <section className="py-16 px-4">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8"
            >
              <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                <Award className="w-8 h-8 text-purple-500" />
                Masterpieces
              </h2>
              <p className="text-gray-400">The highest-rated experiences in my collection.</p>
            </motion.div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {masterpieces.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * index }}
                >
                  <MediaCard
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
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Recently Added */}
      {recentlyAdded.length > 0 && (
        <section className="py-16 px-4 bg-black/50 backdrop-blur-sm">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8"
            >
              <h2 className="text-3xl font-bold text-white mb-2">Recently Added</h2>
              <p className="text-gray-400">The latest additions to my archive.</p>
            </motion.div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {recentlyAdded.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * index }}
                >
                  <MediaCard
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
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Favorites */}
      {favorites.length > 0 && (
        <section className="py-16 px-4">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8"
            >
              <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                <Star className="w-8 h-8 text-yellow-500 fill-current" />
                Favorites
              </h2>
              <p className="text-gray-400">My personal favorites.</p>
            </motion.div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {favorites.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * index }}
                >
                  <MediaCard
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
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
