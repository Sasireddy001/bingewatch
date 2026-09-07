'use client';

import { useMediaStore } from '@/store/mediaStore';
import { Film, Tv, Gamepad2, Star, TrendingUp, Clock } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';

export default function HomePage() {
  const { items, getStatistics, filterByStatus, filterByType } = useMediaStore();
  const stats = getStatistics();
  
  const recentlyAdded = items.slice(-6).reverse();
  const currentlyWatching = filterByStatus('watching').slice(0, 6);
  const currentlyPlaying = filterByStatus('playing').slice(0, 6);
  const favorites = items.filter((item) => item.isFavorite).slice(0, 6);

  const statCards = [
    { label: 'Movies', value: stats.totalMovies, icon: Film, color: 'from-blue-500 to-cyan-500' },
    { label: 'Anime', value: stats.totalAnime, icon: Tv, color: 'from-purple-500 to-pink-500' },
    { label: 'Series', value: stats.totalSeries, icon: Tv, color: 'from-green-500 to-emerald-500' },
    { label: 'Games', value: stats.totalGames, icon: Gamepad2, color: 'from-orange-500 to-red-500' },
  ];

  return (
    <div className="container mx-auto px-4">
      {/* Hero Section */}
      <section className="text-center py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-4">
            The Archive of <span className="text-gradient">Sasidhar</span>
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Every movie, anime, series, and game I've explored, organized in one place.
          </p>
        </motion.div>
      </section>

      {/* Statistics */}
      <section className="mb-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {statCards.map((card, index) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="glass-card rounded-2xl p-6 text-center"
            >
              <div className={`w-12 h-12 bg-gradient-to-br ${card.color} rounded-xl flex items-center justify-center mx-auto mb-4`}>
                <card.icon className="w-6 h-6 text-white" />
              </div>
              <p className="text-3xl font-bold text-white mb-1">{card.value}</p>
              <p className="text-gray-400 text-sm">{card.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Currently Watching */}
      {(currentlyWatching.length > 0 || currentlyPlaying.length > 0) && (
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <Clock className="w-6 h-6 text-purple-400" />
              Currently Watching / Playing
            </h2>
            <Link href="/watching" className="text-purple-400 hover:text-purple-300 transition-colors">
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {[...currentlyWatching, ...currentlyPlaying].slice(0, 6).map((item) => (
              <MediaCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Added */}
      {recentlyAdded.length > 0 && (
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-purple-400" />
              Recently Added
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {recentlyAdded.map((item) => (
              <MediaCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}

      {/* Favorites */}
      {favorites.length > 0 && (
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <Star className="w-6 h-6 text-yellow-400" />
              Favorites
            </h2>
            <Link href="/favorites" className="text-purple-400 hover:text-purple-300 transition-colors">
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {favorites.map((item) => (
              <MediaCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}

      {/* Empty State */}
      {items.length === 0 && (
        <section className="text-center py-20">
          <div className="glass-card rounded-2xl p-12 max-w-2xl mx-auto">
            <Film className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">Your archive is empty</h2>
            <p className="text-gray-400 mb-6">
              Start adding your favorite movies, anime, series, and games to build your personal archive.
            </p>
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-full font-medium hover:opacity-90 transition-opacity"
            >
              Add Your First Item
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}

function MediaCard({ item }: { item: any }) {
  return (
    <Link href={`/${item.type}s/${item.id}`}>
      <motion.div
        whileHover={{ scale: 1.05, y: -8 }}
        className="relative group cursor-pointer"
      >
        <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-gradient-to-br from-gray-800 to-gray-900 glass-card">
          {item.poster ? (
            <img
              src={item.poster}
              alt={item.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Film className="w-12 h-12 text-gray-600" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          
          {item.personalRating && (
            <div className="absolute top-2 right-2 bg-yellow-500/90 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-bold text-black">
              ⭐ {item.personalRating}
            </div>
          )}
          
          {item.isFavorite && (
            <div className="absolute top-2 left-2 bg-red-500/90 backdrop-blur-sm p-1.5 rounded-full">
              <Star className="w-3 h-3 text-white fill-current" />
            </div>
          )}
          
          <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform">
            <h3 className="text-white text-sm font-medium line-clamp-2">{item.title}</h3>
            <p className="text-gray-400 text-xs mt-1 capitalize">{item.type}</p>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
