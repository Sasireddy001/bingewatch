'use client';

import { useMediaStore } from '@/store/mediaStore';
import { Film, Tv, Gamepad2, Star, Clock, TrendingUp, Play, ChevronRight, Heart, Sparkles, Award, Zap, Users, Eye, FolderOpen } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

export default function HomePage() {
  const { items, getStatistics } = useMediaStore();
  const stats = getStatistics();
  
  const recentlyAdded = items.slice(-6).reverse();
  const currentlyWatching = items.filter((item) => item.status === 'watching').slice(0, 6);
  const currentlyPlaying = items.filter((item) => item.status === 'playing').slice(0, 6);
  const favorites = items.filter((item) => item.isFavorite).slice(0, 6);
  const masterpieces = items.filter((item) => item.personalRating && item.personalRating >= 9).slice(0, 6);

  const statCards = [
    { label: 'Movies', value: stats.totalMovies, icon: Film, color: 'from-blue-500 to-cyan-500', bg: 'bg-blue-500/20' },
    { label: 'Anime', value: stats.totalAnime, icon: Tv, color: 'from-purple-500 to-pink-500', bg: 'bg-purple-500/20' },
    { label: 'Series', value: stats.totalSeries, icon: Tv, color: 'from-green-500 to-emerald-500', bg: 'bg-green-500/20' },
    { label: 'Games', value: stats.totalGames, icon: Gamepad2, color: 'from-orange-500 to-red-500', bg: 'bg-orange-500/20' },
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-purple-50">
      {/* Hero Section - Premium Modern */}
      <section className="relative min-h-screen flex items-center justify-center px-4 pt-20 overflow-hidden">
        {/* Animated Background Gradients */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-pink-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 w-80 h-80 bg-orange-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
        </div>

        <div className="max-w-5xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-8"
          >
            <span className="inline-block px-6 py-3 rounded-full bg-gradient-to-r from-purple-600 to-pink-500 text-white text-sm font-semibold shadow-lg shadow-purple-500/30">
              Premium Entertainment Archive
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-6xl md:text-8xl font-bold bg-gradient-to-r from-purple-600 via-pink-500 to-orange-400 bg-clip-text text-transparent mb-8 tracking-tight"
          >
            The Archive of Sasidhar
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-2xl md:text-3xl text-gray-700 mb-12 max-w-3xl mx-auto font-medium"
          >
            Every movie, anime, series, and game I've explored, organized in one place.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-wrap gap-6 justify-center"
          >
            <Link
              href="/masterpiece-vault"
              className="px-10 py-4 bg-gradient-to-r from-purple-600 to-pink-500 text-white rounded-2xl font-semibold text-lg shadow-xl shadow-purple-500/30 hover:shadow-purple-500/50 hover:scale-105 transition-all"
            >
              View Masterpieces
            </Link>
            <Link
              href="/timeline"
              className="px-10 py-4 bg-white text-gray-900 border-2 border-gray-200 rounded-2xl font-semibold text-lg hover:border-purple-500 hover:text-purple-600 transition-all shadow-lg"
            >
              View Journey
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Statistics */}
      <motion.section
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="py-20 px-4 bg-white relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-purple-50 to-pink-50 opacity-50" />
        <div className="max-w-6xl mx-auto relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {statCards.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 + index * 0.1 }}
                  className="p-8 rounded-2xl bg-white border border-gray-200 shadow-xl hover:shadow-2xl hover:scale-105 transition-all"
                >
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-6 shadow-lg`}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <div className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-2">{stat.value}</div>
                  <div className="text-base font-semibold text-gray-600">{stat.label}</div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* Featured Universe */}
      <motion.section
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="py-20 px-4"
      >
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12"
          >
            <h2 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-500 bg-clip-text text-transparent mb-4">Featured Universe</h2>
            <p className="text-xl text-gray-700">These are the stories that define me.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {items.slice(0, 4).map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 + index * 0.1 }}
                className="group"
              >
                <div className="relative rounded-3xl overflow-hidden bg-white border-2 border-gray-200 shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300">
                  {/* Backdrop */}
                  {item.banner ? (
                    <img
                      src={item.banner}
                      alt={item.title}
                      className="w-full h-72 object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                  ) : (
                    <div className="w-full h-72 bg-gradient-to-br from-purple-100 to-pink-100" />
                  )}

                  {/* Content */}
                  <div className="p-8">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="px-4 py-2 rounded-full bg-gradient-to-r from-purple-600 to-pink-500 text-white text-sm font-semibold capitalize shadow-md">
                        {item.type}
                      </span>
                      {item.personalRating && (
                        <div className="flex items-center gap-2 bg-yellow-50 px-3 py-1 rounded-full">
                          <Star className="w-5 h-5 text-yellow-500 fill-current" />
                          <span className="text-base font-bold text-gray-900">{item.personalRating}/10</span>
                        </div>
                      )}
                    </div>

                    <h3 className="text-2xl font-bold text-gray-900 mb-3">{item.title}</h3>
                    
                    {item.whyItMattered && (
                      <p className="text-gray-600 text-base mb-6 line-clamp-2">
                        "{item.whyItMattered}"
                      </p>
                    )}

                    <Link
                      href={`/${item.type}s/${item.id}`}
                      className="inline-flex items-center gap-2 text-purple-600 font-bold text-lg hover:text-purple-700 transition-colors group-hover:gap-3"
                    >
                      View Details
                      <ChevronRight className="w-5 h-5" />
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Masterpieces */}
      {masterpieces.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="py-20 px-4 bg-white relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-purple-50 to-pink-50 opacity-50" />
          <div className="max-w-6xl mx-auto relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-12"
            >
              <h2 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-500 bg-clip-text text-transparent mb-4">Masterpieces</h2>
              <p className="text-xl text-gray-700">The highest-rated experiences in my collection.</p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {masterpieces.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.0 + index * 0.1 }}
                  className="group"
                >
                  <div className="relative rounded-3xl overflow-hidden bg-gray-50 border-2 border-gray-200 hover:shadow-2xl hover:scale-105 transition-all duration-300">
                    {item.poster ? (
                      <img
                        src={item.poster}
                        alt={item.title}
                        className="w-full h-64 object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                    ) : (
                      <div className="w-full h-64 bg-gradient-to-br from-purple-100 to-pink-100" />
                    )}

                    <div className="p-6">
                      <div className="flex items-center gap-2 mb-3 bg-yellow-50 px-3 py-1 rounded-full w-fit">
                        <Star className="w-5 h-5 text-yellow-500 fill-current" />
                        <span className="text-base font-bold text-gray-900">{item.personalRating}/10</span>
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">{item.title}</h3>
                      <p className="text-base text-gray-600">{item.releaseYear}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.section>
      )}
    </div>
  );
}
