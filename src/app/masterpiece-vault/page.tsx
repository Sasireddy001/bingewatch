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
    <div className="min-h-screen bg-gradient-hero pt-32 pb-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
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
            <Award className="w-16 h-16 text-yellow-400" />
          </motion.div>
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-4">Masterpiece Vault</h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            The sacred collection of content that achieved perfection. Rated 9/10 or higher.
          </p>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16"
        >
          <div className="glass-card rounded-2xl p-6 text-center">
            <p className="text-4xl font-bold text-white mb-2">{masterpieces.length}</p>
            <p className="text-gray-400">Total Masterpieces</p>
          </div>
          <div className="glass-card rounded-2xl p-6 text-center">
            <p className="text-4xl font-bold text-white mb-2">{movieMasterpieces.length}</p>
            <p className="text-gray-400">Movies</p>
          </div>
          <div className="glass-card rounded-2xl p-6 text-center">
            <p className="text-4xl font-bold text-white mb-2">{animeMasterpieces.length}</p>
            <p className="text-gray-400">Anime</p>
          </div>
          <div className="glass-card rounded-2xl p-6 text-center">
            <p className="text-4xl font-bold text-white mb-2">{gameMasterpieces.length}</p>
            <p className="text-gray-400">Games</p>
          </div>
        </motion.div>

        {masterpieces.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <div className="glass-card rounded-3xl p-16 max-w-2xl mx-auto">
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
                transition={{ delay: 0.3 }}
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
                transition={{ delay: 0.4 }}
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
                transition={{ delay: 0.5 }}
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
                transition={{ delay: 0.6 }}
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
