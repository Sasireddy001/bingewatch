'use client';

import { useMediaStore } from '@/store/mediaStore';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Star, Heart, Calendar, Clock, Play, ChevronRight, Film, Tv, Gamepad2, Award, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { Recommendations } from '@/components/media/Recommendations';

export default function AnimeDetailPage() {
  const params = useParams();
  const { items, updateItem } = useMediaStore();
  const item = items.find((i) => i.id === params.id);

  const [isFavorite, setIsFavorite] = useState(item?.isFavorite || false);

  if (!item) {
    return (
      <div className="min-h-screen bg-gradient-hero flex items-center justify-center">
        <div className="text-center">
          <Tv className="w-20 h-20 text-gray-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Anime not found</h2>
          <p className="text-gray-400">This anime doesn't exist in your archive.</p>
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
        
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
        
        <div className="absolute bottom-0 left-0 right-0 p-8 md:p-16">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col md:flex-row gap-8 items-end"
            >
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
                      <Tv className="w-16 h-16 text-gray-600" />
                    </div>
                  )}
                </div>
              </div>

              <div className="flex-1">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <div className="flex items-center gap-3 mb-4">
                    <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-400 text-sm font-medium">
                      Anime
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

      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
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
          </div>

          <div className="space-y-8">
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
                {item.category && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Category</span>
                    <span className="text-white">{item.category}</span>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>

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
