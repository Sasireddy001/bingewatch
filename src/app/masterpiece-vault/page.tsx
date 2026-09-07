'use client';

import { useMediaStore } from '@/store/mediaStore';
import { Award, Star, Film, Tv, Gamepad2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { MediaCard } from '@/components/media/MediaCard';
import Link from 'next/link';

export default function MasterpieceVaultPage() {
  const { items, filterByType } = useMediaStore();
  const masterpieces = items.filter((item) => item.personalRating && item.personalRating >= 9);
  
  const movieMasterpieces = masterpieces.filter((i) => i.type === 'movie');
  const animeMasterpieces = masterpieces.filter((i) => i.type === 'anime');
  const seriesMasterpieces = masterpieces.filter((i) => i.type === 'series');
  const gameMasterpieces = masterpieces.filter((i) => i.type === 'game');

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
        duration: 0.5,
      },
    },
  };

  return (
    <div className="min-h-screen bg-black pt-32 pb-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header - Sacred Hall */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-16 text-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="inline-block mb-6"
          >
            <Award className="w-20 h-20 text-yellow-400" />
          </motion.div>
          <h1 className="text-6xl md:text-8xl font-bold text-white mb-4 tracking-tight">Masterpiece Vault</h1>
          <p className="text-2xl text-gray-400 max-w-3xl mx-auto font-light">
            The sacred collection of content that achieved perfection.
          </p>
          <div className="w-24 h-1 bg-gradient-to-r from-yellow-500 to-orange-500 mx-auto mt-8" />
        </motion.div>

        {/* Featured Masterpieces */}
        {masterpieces.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-20"
          >
            <h2 className="text-3xl font-bold text-white mb-8 text-center">Featured Masterpieces</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {masterpieces.slice(0, 3).map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  className="relative group"
                >
                  <div className="relative aspect-[2/3] rounded-3xl overflow-hidden">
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
                      {item.personalRating && (
                        <div className="flex items-center gap-2 mb-2">
                          <Star className="w-5 h-5 text-yellow-400 fill-current" />
                          <span className="text-3xl font-bold text-yellow-400">{item.personalRating}</span>
                        </div>
                      )}
                      {item.whyItMattered && (
                        <p className="text-gray-300 text-center italic text-sm line-clamp-2">"{item.whyItMattered}"</p>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16"
        >
          <div className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-500/20 rounded-2xl p-6 text-center">
            <p className="text-5xl font-bold text-white mb-2">{masterpieces.length}</p>
            <p className="text-gray-400">Total Masterpieces</p>
          </div>
          <div className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20 rounded-2xl p-6 text-center">
            <p className="text-5xl font-bold text-white mb-2">{movieMasterpieces.length}</p>
            <p className="text-gray-400">Movies</p>
          </div>
          <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-2xl p-6 text-center">
            <p className="text-5xl font-bold text-white mb-2">{animeMasterpieces.length}</p>
            <p className="text-gray-400">Anime</p>
          </div>
          <div className="bg-gradient-to-br from-orange-500/10 to-red-500/10 border border-orange-500/20 rounded-2xl p-6 text-center">
            <p className="text-5xl font-bold text-white mb-2">{gameMasterpieces.length}</p>
            <p className="text-gray-400">Games</p>
          </div>
        </motion.div>

        {masterpieces.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <div className="bg-gradient-to-br from-yellow-500/5 to-orange-500/5 border border-yellow-500/10 rounded-3xl p-16 max-w-2xl mx-auto">
              <Award className="w-20 h-20 text-gray-600 mx-auto mb-6" />
              <h2 className="text-3xl font-bold text-white mb-4">The Vault Awaits</h2>
              <p className="text-gray-400 mb-8">
                The greatest stories of your life will earn a place here.
              </p>
              <Link
                href="/admin"
                className="btn-primary rounded-full px-8 py-4 inline-flex items-center gap-2"
              >
                Discover Your First Masterpiece
              </Link>
            </div>
          </motion.div>
        ) : (
          <>
            {/* Movies */}
            {movieMasterpieces.length > 0 && (
              <motion.section
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="mb-16"
              >
                <div className="flex items-center gap-3 mb-8">
                  <Film className="w-8 h-8 text-blue-400" />
                  <h2 className="text-3xl font-bold text-white">Cinematic Masterpieces</h2>
                </div>
                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6"
                >
                  {movieMasterpieces.map((item) => (
                    <motion.div key={item.id} variants={itemVariants}>
                      <MediaCard item={item} />
                    </motion.div>
                  ))}
                </motion.div>
              </motion.section>
            )}

            {/* Anime */}
            {animeMasterpieces.length > 0 && (
              <motion.section
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="mb-16"
              >
                <div className="flex items-center gap-3 mb-8">
                  <Tv className="w-8 h-8 text-purple-400" />
                  <h2 className="text-3xl font-bold text-white">Anime Masterpieces</h2>
                </div>
                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6"
                >
                  {animeMasterpieces.map((item) => (
                    <motion.div key={item.id} variants={itemVariants}>
                      <MediaCard item={item} />
                    </motion.div>
                  ))}
                </motion.div>
              </motion.section>
            )}

            {/* Series */}
            {seriesMasterpieces.length > 0 && (
              <motion.section
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="mb-16"
              >
                <div className="flex items-center gap-3 mb-8">
                  <Tv className="w-8 h-8 text-green-400" />
                  <h2 className="text-3xl font-bold text-white">Series Masterpieces</h2>
                </div>
                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6"
                >
                  {seriesMasterpieces.map((item) => (
                    <motion.div key={item.id} variants={itemVariants}>
                      <MediaCard item={item} />
                    </motion.div>
                  ))}
                </motion.div>
              </motion.section>
            )}

            {/* Games */}
            {gameMasterpieces.length > 0 && (
              <motion.section
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="mb-16"
              >
                <div className="flex items-center gap-3 mb-8">
                  <Gamepad2 className="w-8 h-8 text-orange-400" />
                  <h2 className="text-3xl font-bold text-white">Gaming Masterpieces</h2>
                </div>
                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6"
                >
                  {gameMasterpieces.map((item) => (
                    <motion.div key={item.id} variants={itemVariants}>
                      <MediaCard item={item} />
                    </motion.div>
                  ))}
                </motion.div>
              </motion.section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
