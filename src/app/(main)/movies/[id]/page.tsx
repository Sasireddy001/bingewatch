'use client';

import { useMediaStore } from '@/store/mediaStore';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Star, Heart, Calendar, Clock, Play, ChevronRight, Film, Tv, Gamepad2, Award, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { Recommendations } from '@/components/media/Recommendations';

export default function MovieDetailPage() {
  const params = useParams();
  const { items, updateItem } = useMediaStore();
  const item = items.find((i) => i.id === params.id);

  const [isFavorite, setIsFavorite] = useState(item?.isFavorite || false);

  if (!item) {
    return (
      <div className="min-h-screen bg-gradient-hero flex items-center justify-center">
        <div className="text-center">
          <Film className="w-20 h-20 text-gray-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Movie not found</h2>
          <p className="text-gray-400">This movie doesn't exist in your archive.</p>
        </div>
      </div>
    );
  }

  const toggleFavorite = () => {
    setIsFavorite(!isFavorite);
    updateItem(item.id, { isFavorite: !isFavorite });
  };

  return (
    <div className="min-h-screen bg-gradient-hero">
      {/* Hero Banner */}
      <div className="relative h-[70vh] overflow-hidden">
        {item.banner ? (
          <img
            src={item.banner}
            alt={item.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-purple-900/50 to-pink-900/50" />
        )}
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
        
        {/* Content */}
        <div className="absolute bottom-0 left-0 right-0 p-8 md:p-16">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col md:flex-row gap-8 items-end"
            >
              {/* Poster */}
              <div className="flex-shrink-0">
                <div className="w-48 md:w-64 aspect-[2/3] rounded-2xl overflow-hidden glass-card shadow-2xl">
                  {item.poster ? (
                    <img
                      src={item.poster}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Film className="w-16 h-16 text-gray-600" />
                    </div>
                  )}
                </div>
              </div>

              {/* Info */}
              <div className="flex-1">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <div className="flex items-center gap-3 mb-4">
                    <span className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-400 text-sm font-medium">
                      Movie
                    </span>
                    {item.releaseYear && (
                      <span className="text-gray-400 text-sm">{item.releaseYear}</span>
                    )}
                  </div>

                  <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">{item.title}</h1>

                  {item.description && (
                    <p className="text-gray-300 text-lg mb-6 line-clamp-3">{item.description}</p>
                  )}

                  <div className="flex flex-wrap gap-4 mb-6">
                    {item.personalRating && (
                      <div className="flex items-center gap-2">
                        <Star className="w-5 h-5 text-yellow-400 fill-current" />
                        <span className="text-white font-semibold">{item.personalRating}/10</span>
                      </div>
                    )}
                    {item.runtime && (
                      <div className="flex items-center gap-2 text-gray-400">
                        <Clock className="w-5 h-5" />
                        <span>{item.runtime} min</span>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-4">
                    <button
                      onClick={toggleFavorite}
                      className={`px-6 py-3 rounded-xl font-medium transition-all ${
                        isFavorite
                          ? 'bg-red-500 text-white'
                          : 'bg-white/10 text-white hover:bg-white/20'
                      }`}
                    >
                      <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Details Section */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Personal Review */}
            {item.personalReview && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="glass-card rounded-2xl p-6"
              >
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-400" />
                  My Review
                </h3>
                <p className="text-gray-300 leading-relaxed">{item.personalReview}</p>
              </motion.div>
            )}

            {/* Genres */}
            {item.genres && item.genres.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="glass-card rounded-2xl p-6"
              >
                <h3 className="text-xl font-bold text-white mb-4">Genres</h3>
                <div className="flex flex-wrap gap-2">
                  {item.genres.map((genre) => (
                    <span
                      key={genre}
                      className="px-4 py-2 rounded-full bg-white/10 text-gray-300 text-sm"
                    >
                      {genre}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Tags */}
            {item.tags && item.tags.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="glass-card rounded-2xl p-6"
              >
                <h3 className="text-xl font-bold text-white mb-4">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-4 py-2 rounded-full bg-purple-500/20 text-purple-300 text-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Collections */}
            {item.collections && item.collections.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="glass-card rounded-2xl p-6"
              >
                <h3 className="text-xl font-bold text-white mb-4">Collections</h3>
                <div className="flex flex-wrap gap-2">
                  {item.collections.map((collection) => (
                    <span
                      key={collection}
                      className="px-4 py-2 rounded-full bg-pink-500/20 text-pink-300 text-sm"
                    >
                      {collection}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            {/* Statistics */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="glass-card rounded-2xl p-6"
            >
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-400" />
                Statistics
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Status</span>
                  <span className="text-white capitalize">{item.status}</span>
                </div>
                {item.releaseYear && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Release Year</span>
                    <span className="text-white">{item.releaseYear}</span>
                  </div>
                )}
                {item.runtime && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Runtime</span>
                    <span className="text-white">{item.runtime} min</span>
                  </div>
                )}
                {item.category && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Category</span>
                    <span className="text-white">{item.category}</span>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Watch History */}
            {item.watchHistory && item.watchHistory.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="glass-card rounded-2xl p-6"
              >
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-blue-400" />
                  Watch History
                </h3>
                <div className="space-y-2">
                  {item.watchHistory.map((entry: any, index: number) => (
                    <div key={index} className="text-sm text-gray-400">
                      {new Date(entry.date).toLocaleDateString()} - {entry.status || 'Watched'}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Recommendations */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="mt-12"
        >
          <Recommendations itemId={item.id} />
        </motion.div>
      </div>
    </div>
  );
}
