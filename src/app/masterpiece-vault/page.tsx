'use client';

import { useMediaStore } from '@/store/mediaStore';
import { Award, Star, Play } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';

// Only the 3 pillars as specified
const masterpieces = [
  {
    id: 'fight-club',
    title: 'Fight Club',
    description: 'An insomniac office worker and a devil-may-care soap maker form an underground fight club that evolves into much more.',
    type: 'movie',
    banner: 'https://image.tmdb.org/t/p/original/hZkgoQYus5vegHoetLkCJzb17zJ.jpg',
    poster: 'https://image.tmdb.org/t/p/w500/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg',
    rating: 9.4,
    year: 1999,
    whyItMattered: 'A story that completely changed how I saw identity and modern life.',
    collections: ['Masterpieces', 'Mind-Blowing Stories'],
  },
  {
    id: 'attack-on-titan',
    title: 'Attack on Titan',
    description: 'After his hometown is destroyed and his mother is killed, young Eren Jaeger vows to cleanse the earth of the giant humanoid Titans.',
    type: 'anime',
    banner: 'https://image.tmdb.org/t/p/original/sv1xJUazXeYqALzczSZ3O6nkH75.jpg',
    poster: 'https://image.tmdb.org/t/p/w500/rX1jZ8tIzSYDg5uRkZLk9kq8j9z.jpg',
    rating: 9.8,
    year: 2013,
    whyItMattered: 'One of the most ambitious stories I have ever experienced.',
    collections: ['Masterpieces', 'Peak Fiction'],
  },
  {
    id: 'game-of-thrones',
    title: 'Game of Thrones',
    description: 'Nine noble families fight for control over the lands of Westeros, while an ancient enemy returns.',
    type: 'series',
    banner: 'https://image.tmdb.org/t/p/original/suopoADq0k8YZr4dQXcU6pToj6s.jpg',
    poster: 'https://image.tmdb.org/t/p/w500/1XS1oqL89opfnbLl8WnZY1O1uJx.jpg',
    rating: 9.0,
    year: 2011,
    whyItMattered: 'A world so rich that it felt real.',
    collections: ['Masterpieces', 'Epic Fantasy'],
  },
];

export default function MasterpieceVaultPage() {
  return (
    <div className="min-h-screen bg-black pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-16 pt-24 text-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="inline-block mb-6"
          >
            <Award className="w-20 h-20 text-yellow-400" />
          </motion.div>
          <h1 className="text-5xl font-bold text-white mb-4">Masterpiece Vault</h1>
          <p className="text-2xl text-gray-400 max-w-3xl mx-auto font-light">
            The sacred collection of content that achieved perfection.
          </p>
          <div className="w-24 h-1 bg-gradient-to-r from-yellow-500 to-orange-500 mx-auto mt-8" />
        </motion.div>

        {/* Featured Masterpieces - Only 3 Pillars */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-20"
        >
          <h2 className="text-3xl font-bold text-white mb-8 text-center">The Three Pillars</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {masterpieces.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + index * 0.1 }}
                className="relative group"
              >
                <div className="relative aspect-[2/3] rounded-3xl overflow-hidden bg-white/5 border border-white/10">
                  {/* Spotlight Effect */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent z-10" />
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 bg-yellow-500/20 rounded-full blur-3xl group-hover:bg-yellow-500/30 transition-all" />
                  
                  {item.banner ? (
                    <img
                      src={item.banner}
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900" />
                  )}
                  
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-8 z-20">
                    {item.poster && (
                      <div className="w-32 aspect-[2/3] rounded-xl overflow-hidden shadow-2xl mb-6">
                        <img
                          src={item.poster}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <h3 className="text-2xl font-bold text-white text-center mb-2">{item.title}</h3>
                    <div className="flex items-center gap-2 mb-2">
                      <Star className="w-5 h-5 text-yellow-400 fill-current" />
                      <span className="text-3xl font-bold text-yellow-400">{item.rating}</span>
                    </div>
                    {item.whyItMattered && (
                      <p className="text-gray-300 text-center italic text-sm line-clamp-2">"{item.whyItMattered}"</p>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="grid grid-cols-3 gap-6 mb-16"
        >
          <div className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-500/20 rounded-2xl p-6 text-center">
            <p className="text-5xl font-bold text-white mb-2">3</p>
            <p className="text-gray-400">Masterpieces</p>
          </div>
          <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-2xl p-6 text-center">
            <p className="text-5xl font-bold text-white mb-2">9.7</p>
            <p className="text-gray-400">Avg Rating</p>
          </div>
          <div className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20 rounded-2xl p-6 text-center">
            <p className="text-5xl font-bold text-white mb-2">∞</p>
            <p className="text-gray-400">Impact</p>
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="text-center"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-500 text-white rounded-full font-semibold text-lg hover:opacity-90 transition-opacity"
          >
            <Play className="w-5 h-5" />
            Return to Home
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
