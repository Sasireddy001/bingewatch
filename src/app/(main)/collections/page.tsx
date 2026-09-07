'use client';

import { useMediaStore } from '@/store/mediaStore';
import { Folder, Sparkles, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';

export default function CollectionsPage() {
  const { collections, filterByCollection } = useMediaStore();

  const collectionColors: Record<string, string> = {
    'Masterpieces': 'from-yellow-500 to-orange-500',
    'Must Watch': 'from-purple-500 to-pink-500',
    'Must Play': 'from-green-500 to-emerald-500',
    'Mind-Blowing': 'from-blue-500 to-cyan-500',
    'Hidden Gems': 'from-indigo-500 to-purple-500',
    'Top Movies': 'from-red-500 to-pink-500',
    'Top Anime': 'from-pink-500 to-rose-500',
    'Top Series': 'from-blue-500 to-indigo-500',
    'Top Games': 'from-orange-500 to-red-500',
    'Classics': 'from-amber-500 to-yellow-500',
    'Recent Favorites': 'from-teal-500 to-cyan-500',
  };

  const collectionIcons: Record<string, string> = {
    'Masterpieces': '🏆',
    'Must Watch': '⭐',
    'Must Play': '🎮',
    'Mind-Blowing': '🤯',
    'Hidden Gems': '💎',
    'Top Movies': '🎬',
    'Top Anime': '🎌',
    'Top Series': '📺',
    'Top Games': '🕹️',
    'Classics': '🎭',
    'Recent Favorites': '❤️',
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
              <Sparkles className="w-8 h-8 text-purple-400" />
            </motion.div>
            <h1 className="text-4xl md:text-5xl font-bold text-white">Collections</h1>
          </div>
          <p className="text-gray-400 text-lg">Curated collections of your favorite content</p>
        </motion.div>

        {collections.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <div className="glass-card rounded-3xl p-16 max-w-2xl mx-auto">
              <Folder className="w-20 h-20 text-gray-600 mx-auto mb-6" />
              <h2 className="text-3xl font-bold text-white mb-4">No collections yet</h2>
              <p className="text-gray-400 mb-8">
                Create collections in the Admin Dashboard to organize your archive.
              </p>
              <Link
                href="/admin"
                className="btn-primary rounded-full px-8 py-4 inline-flex items-center gap-2"
              >
                Create Collection
                <ChevronRight className="w-5 h-5" />
              </Link>
            </div>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {collections.map((collection, index) => {
              const items = filterByCollection(collection.id);
              const gradient = collectionColors[collection.name] || 'from-purple-500 to-pink-500';
              const icon = collectionIcons[collection.name] || '📁';

              return (
                <motion.div
                  key={collection.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link href={`/collections/${collection.id}`}>
                    <div className="collection-card h-64 relative overflow-hidden rounded-3xl glass-card">
                      {/* Gradient Background */}
                      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-20`} />
                      
                      {/* Icon */}
                      <div className="absolute top-6 left-6 text-6xl">{icon}</div>
                      
                      {/* Content */}
                      <div className="absolute bottom-0 left-0 right-0 p-6">
                        <h3 className="text-2xl font-bold text-white mb-2">{collection.name}</h3>
                        <p className="text-gray-300 text-sm mb-4">{items.length} items</p>
                        {collection.description && (
                          <p className="text-gray-400 text-sm line-clamp-2">{collection.description}</p>
                        )}
                      </div>

                      {/* Hover Effect */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300" />
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
