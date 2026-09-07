'use client';

import { useMediaStore } from '@/store/mediaStore';
import { Film, Tv, Gamepad2, Star, Clock, TrendingUp, Play, ChevronRight, Heart, Sparkles, Award, Zap, Users, Eye } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useAnalytics } from '@/contexts/AnalyticsContext';

export default function HomePage() {
  const { items, getStatistics, filterByStatus, filterByType } = useMediaStore();
  const { totalVisits, uniqueVisitors, homepageViews, movieViews, animeViews, seriesViews, gameViews } = useAnalytics();
  const stats = getStatistics();
  
  const recentlyAdded = items.slice(-6).reverse();
  const currentlyWatching = filterByStatus('watching').slice(0, 6);
  const currentlyPlaying = filterByStatus('playing').slice(0, 6);
  const favorites = items.filter((item) => item.isFavorite).slice(0, 6);
  const masterpieces = items.filter((item) => item.personalRating && item.personalRating >= 9).slice(0, 6);
  const lifeChanging = items.filter((item) => item.personalRating && item.personalRating >= 8.5).slice(0, 6);
  const perfectEndings = items.filter((item) => item.status === 'completed' && item.personalRating && item.personalRating >= 8).slice(0, 6);
  const addictive = items.filter((item) => item.type === 'game' && item.personalRating && item.personalRating >= 8).slice(0, 6);

  const [activeIndex, setActiveIndex] = useState(0);
  const featuredItems = items.slice(0, 4);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % featuredItems.length);
    }, 8000);
    return () => clearInterval(interval);
  }, [featuredItems.length]);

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
    <div className="min-h-screen bg-gradient-hero">
      {/* Animated Background Orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/30 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.2, 0.4, 0.2],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2,
          }}
          className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-500/30 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.2, 0.3, 0.2],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 4,
          }}
          className="absolute top-1/2 left-1/2 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl"
        />
      </div>

      {/* Hero Section - Rotating Cinematic Hero */}
      <section className="relative min-h-screen flex items-center justify-center px-4 pt-20 overflow-hidden">
        <AnimatePresence mode="wait">
          {featuredItems.map((item, index) => (
            activeIndex === index && (
              <motion.div
                key={item.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1 }}
                className="absolute inset-0"
              >
                {/* Backdrop with Ken Burns Effect */}
                {item.banner ? (
                  <motion.img
                    src={item.banner}
                    alt={item.title}
                    initial={{ scale: 1 }}
                    animate={{ scale: 1.1 }}
                    transition={{ duration: 8, ease: "linear" }}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-purple-900/50 to-pink-900/50" />
                )}
                
                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent" />
                
                {/* Content */}
                <div className="relative z-10 max-w-6xl mx-auto text-center">
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="mb-8"
                  >
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                      className="inline-block mb-6"
                    >
                      <Sparkles className="w-12 h-12 text-purple-400" />
                    </motion.div>
                  </motion.div>

                  <motion.h1
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="text-5xl md:text-7xl lg:text-8xl font-bold mb-4 leading-tight"
                  >
                    <span className="text-white">{item.title}</span>
                  </motion.h1>

                  {item.personalRating && (
                    <motion.div
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                      className="flex items-center justify-center gap-2 mb-4"
                    >
                      <Star className="w-6 h-6 text-yellow-400 fill-current" />
                      <span className="text-4xl font-bold text-white">{item.personalRating}/10</span>
                    </motion.div>
                  )}

                  {item.whyItMattered && (
                    <motion.p
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 }}
                      className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto mb-6 italic"
                    >
                      "{item.whyItMattered}"
                    </motion.p>
                  )}

                  {item.collections && item.collections.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.6 }}
                      className="flex flex-wrap justify-center gap-2 mb-8"
                    >
                      {item.collections.map((collection) => (
                        <span
                          key={collection}
                          className="px-4 py-2 rounded-full bg-purple-500/20 text-purple-300 text-sm font-medium"
                        >
                          {collection}
                        </span>
                      ))}
                    </motion.div>
                  )}

                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7 }}
                    className="flex flex-col sm:flex-row gap-4 justify-center"
                  >
                    <Link
                      href={`/${item.type}s/${item.id}`}
                      className="btn-primary rounded-full px-8 py-4 text-lg"
                    >
                      <Play className="w-5 h-5 mr-2" />
                      View Details
                    </Link>
                    <Link
                      href="/masterpiece-vault"
                      className="btn-secondary rounded-full px-8 py-4 text-lg"
                    >
                      <Award className="w-5 h-5 mr-2" />
                      Masterpiece Vault
                    </Link>
                  </motion.div>
                </div>

                {/* Scroll Indicator */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.5 }}
                  className="absolute bottom-8 left-1/2 -translate-x-1/2"
                >
                  <motion.div
                    animate={{ y: [0, 10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="text-gray-500"
                  >
                    <ChevronRight className="w-6 h-6 rotate-90" />
                  </motion.div>
                </motion.div>
              </motion.div>
            )
          ))}
        </AnimatePresence>
      </section>

      {/* Featured Universe */}
      <motion.section
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="relative py-20 px-4"
      >
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Featured Universe</h2>
            <p className="text-gray-400 text-lg">These are the stories that define me.</p>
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
                <div className="relative rounded-3xl overflow-hidden glass-card">
                  {/* Backdrop */}
                  {item.banner ? (
                    <img
                      src={item.banner}
                      alt={item.title}
                      className="w-full h-64 object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-64 bg-gradient-to-br from-gray-800 to-gray-900" />
                  )}
                  
                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
                  
                  {/* Content */}
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <div className="flex items-start gap-4">
                      {/* Poster */}
                      <div className="flex-shrink-0 w-24 aspect-[2/3] rounded-xl overflow-hidden shadow-2xl">
                        {item.poster ? (
                          <img
                            src={item.poster}
                            alt={item.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-gray-700 to-gray-800" />
                        )}
                      </div>
                      
                      {/* Info */}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="px-2 py-1 rounded-full bg-purple-500/20 text-purple-400 text-xs font-medium capitalize">
                            {item.type}
                          </span>
                          {item.personalRating && (
                            <span className="px-2 py-1 rounded-full bg-yellow-500/90 text-black text-xs font-bold">
                              ⭐ {item.personalRating}
                            </span>
                          )}
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
                        {item.personalReview && (
                          <p className="text-gray-300 text-sm line-clamp-2 mb-3 italic">"{item.personalReview}"</p>
                        )}
                        {item.collections && item.collections.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {item.collections.slice(0, 2).map((collection) => (
                              <span
                                key={collection}
                                className="px-2 py-1 rounded-full bg-pink-500/20 text-pink-300 text-xs"
                              >
                                {collection}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Visitor Analytics */}
      <motion.section
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="relative py-20 px-4"
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <Users className="w-8 h-8 text-purple-400" />
            <h2 className="text-3xl font-bold text-white">Archive Visitors</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="glass-card rounded-2xl p-6 text-center">
              <Eye className="w-8 h-8 text-purple-400 mx-auto mb-4" />
              <p className="text-4xl font-bold text-white mb-2">{totalVisits}</p>
              <p className="text-gray-400 text-sm">Total Visits</p>
            </div>
            <div className="glass-card rounded-2xl p-6 text-center">
              <Users className="w-8 h-8 text-blue-400 mx-auto mb-4" />
              <p className="text-4xl font-bold text-white mb-2">{uniqueVisitors}</p>
              <p className="text-gray-400 text-sm">Unique Visitors</p>
            </div>
            <div className="glass-card rounded-2xl p-6 text-center">
              <Film className="w-8 h-8 text-green-400 mx-auto mb-4" />
              <p className="text-4xl font-bold text-white mb-2">{movieViews}</p>
              <p className="text-gray-400 text-sm">Movie Views</p>
            </div>
            <div className="glass-card rounded-2xl p-6 text-center">
              <Tv className="w-8 h-8 text-pink-400 mx-auto mb-4" />
              <p className="text-4xl font-bold text-white mb-2">{animeViews}</p>
              <p className="text-gray-400 text-sm">Anime Views</p>
            </div>
          </div>
        </div>
      </motion.section>

      {/* My DNA Section */}
      <motion.section
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
        className="relative py-20 px-4"
      >
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">The Stories That Shaped Me</h2>
            <p className="text-gray-400 text-lg">My DNA through entertainment</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {statCards.map((card, index) => (
              <motion.div
                key={card.label}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1 + index * 0.1 }}
                className="group"
              >
                <div className="relative h-80 rounded-3xl overflow-hidden glass-card cursor-pointer">
                  <div className={`absolute inset-0 bg-gradient-to-br ${card.color} opacity-20 group-hover:opacity-30 transition-opacity`} />
                  
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-6">
                    <div className={`w-20 h-20 ${card.bg} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                      <card.icon className="w-10 h-10 text-white" />
                    </div>
                    <p className="text-5xl font-bold text-white mb-2">{card.value}</p>
                    <p className="text-gray-300 text-lg">{card.label}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Living Collections */}
      <section className="relative py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Living Collections</h2>
            <p className="text-gray-400 text-lg">My curated collections of meaningful content</p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6"
          >
            {statCards.map((card, index) => (
              <motion.div
                key={card.label}
                variants={itemVariants}
                className="stat-card glass-card"
              >
                <div className={`w-16 h-16 ${card.bg} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                  <card.icon className="w-8 h-8 text-white" />
                </div>
                <p className="text-4xl font-bold text-white mb-2">{card.value}</p>
                <p className="text-gray-400 text-lg">{card.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* My Masterpieces */}
      {masterpieces.length > 0 && (
        <section className="relative py-20 px-4">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex items-center justify-between mb-8"
            >
              <div>
                <h2 className="text-3xl md:text-4xl font-bold text-white flex items-center gap-3 mb-2">
                  <Award className="w-8 h-8 text-yellow-400 fill-current" />
                  My Masterpieces
                </h2>
                <p className="text-gray-400 text-lg">The content that defined my taste</p>
              </div>
              <Link href="/masterpiece-vault" className="text-purple-400 hover:text-purple-300 transition-colors flex items-center gap-2">
                View All <ChevronRight className="w-5 h-5" />
              </Link>
            </motion.div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {masterpieces.map((item) => (
                <PremiumPosterCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Movies That Changed My Life */}
      {lifeChanging.length > 0 && (
        <section className="relative py-20 px-4">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-8"
            >
              <h2 className="text-3xl md:text-4xl font-bold text-white flex items-center gap-3 mb-2">
                <Zap className="w-8 h-8 text-blue-400" />
                Movies That Changed My Life
              </h2>
              <p className="text-gray-400 text-lg">Films that shifted my perspective</p>
            </motion.div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {lifeChanging.map((item) => (
                <PremiumPosterCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Anime I Recommend To Everyone */}
      {masterpieces.filter((i) => i.type === 'anime').length > 0 && (
        <section className="relative py-20 px-4">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-8"
            >
              <h2 className="text-3xl md:text-4xl font-bold text-white flex items-center gap-3 mb-2">
                <Heart className="w-8 h-8 text-pink-400 fill-current" />
                Anime I Recommend To Everyone
              </h2>
              <p className="text-gray-400 text-lg">Stories worth experiencing</p>
            </motion.div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {masterpieces.filter((i) => i.type === 'anime').map((item) => (
                <PremiumPosterCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Series With Perfect Endings */}
      {perfectEndings.length > 0 && (
        <section className="relative py-20 px-4">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-8"
            >
              <h2 className="text-3xl md:text-4xl font-bold text-white flex items-center gap-3 mb-2">
                <Star className="w-8 h-8 text-green-400 fill-current" />
                Series With Perfect Endings
              </h2>
              <p className="text-gray-400 text-lg">Stories that concluded beautifully</p>
            </motion.div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {perfectEndings.map((item) => (
                <PremiumPosterCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Games I Couldn't Stop Playing */}
      {addictive.length > 0 && (
        <section className="relative py-20 px-4">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-8"
            >
              <h2 className="text-3xl md:text-4xl font-bold text-white flex items-center gap-3 mb-2">
                <Gamepad2 className="w-8 h-8 text-orange-400" />
                Games I Couldn't Stop Playing
              </h2>
              <p className="text-gray-400 text-lg">The ones that consumed me</p>
            </motion.div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {addictive.map((item) => (
                <PremiumPosterCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Currently Watching */}
      {(currentlyWatching.length > 0 || currentlyPlaying.length > 0) && (
        <section className="relative py-20 px-4">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex items-center justify-between mb-8"
            >
              <div>
                <h2 className="text-3xl md:text-4xl font-bold text-white flex items-center gap-3 mb-2">
                  <Clock className="w-8 h-8 text-purple-400" />
                  Currently Immersed
                </h2>
                <p className="text text-gray-400">What I'm experiencing right now</p>
              </div>
              <Link href="/watching" className="text-purple-400 hover:text-purple-300 transition-colors flex items-center gap-2">
                View All <ChevronRight className="w-5 h-5" />
              </Link>
            </motion.div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {[...currentlyWatching, ...currentlyPlaying].slice(0, 6).map((item) => (
                <PremiumPosterCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Recently Added */}
      {recentlyAdded.length > 0 && (
        <section className="relative py-20 px-4">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-8"
            >
              <h2 className="text-3xl md:text-4xl font-bold text-white flex items-center gap-3 mb-2">
                <TrendingUp className="w-8 h-8 text-green-400" />
                Recently Added
              </h2>
              <p className="text text-gray-400">Latest additions to my archive</p>
            </motion.div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {recentlyAdded.map((item) => (
                <PremiumPosterCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Favorites */}
      {favorites.length > 0 && (
        <section className="relative py-20 px-4">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex items-center justify-between mb-8"
            >
              <div>
                <h2 className="text-3xl md:text-4xl font-bold text-white flex items-center gap-3 mb-2">
                  <Heart className="w-8 h-8 text-red-400 fill-current" />
                  My Favorites
                </h2>
                <p className="text text-gray-400">The ones I hold closest</p>
              </div>
              <Link href="/favorites" className="text-purple-400 hover:text-purple-300 transition-colors flex items-center gap-2">
                View All <ChevronRight className="w-5 h-5" />
              </Link>
            </motion.div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {favorites.map((item) => (
                <PremiumPosterCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Empty State */}
      {items.length === 0 && (
        <section className="relative py-20 px-4">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="glass-card rounded-3xl p-16 text-center"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="inline-block mb-8"
              >
                <Film className="w-24 h-24 text-gray-600" />
              </motion.div>
              <h2 className="text-4xl font-bold text-white mb-4">My archive is empty</h2>
              <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
                Every great archive starts with a single entry. Begin documenting your entertainment journey.
              </p>
              <Link
                href="/admin"
                className="btn-primary rounded-full px-10 py-5 text-xl inline-flex items-center gap-3"
              >
                <Play className="w-6 h-6" />
                Add My First Memory
              </Link>
            </motion.div>
          </div>
        </section>
      )}
    </div>
  );
}

function PremiumPosterCard({ item }: { item: any }) {
  return (
    <Link href={`/${item.type}s/${item.id}`}>
      <div className="poster-card group">
        <div className="relative aspect-[2/3] rounded-2xl overflow-hidden bg-gradient-to-br from-gray-800 to-gray-900 glass-card">
          {item.poster ? (
            <img
              src={item.poster}
              alt={item.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Play className="w-16 h-16 text-gray-600" />
            </div>
          )}
          
          <div className="poster-overlay" />
          
          {item.personalRating && (
            <div className="rating-badge bg-yellow-500/90 text-black">
              ⭐ {item.personalRating}
            </div>
          )}
          
          {item.isFavorite && (
            <div className="absolute top-3 left-3 bg-red-500/90 backdrop-blur-md p-2 rounded-full">
              <Heart className="w-4 h-4 text-white fill-current" />
            </div>
          )}
          
          <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <h3 className="text-white font-semibold text-lg line-clamp-2 mb-1">{item.title}</h3>
            <p className="text-gray-400 text-sm capitalize">{item.type}</p>
          </div>
        </div>
      </div>
    </Link>
  );
}
