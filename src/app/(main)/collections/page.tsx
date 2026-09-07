'use client';

import { useMediaStore } from '@/store/mediaStore';
import { Folder, Sparkles, ChevronRight, Film } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';

export default function CollectionsPage() {
  const { collections, filterByCollection, items } = useMediaStore();

  // Predefined collections
  const predefinedCollections = [
    {
      id: 'mind-blowing',
      name: 'Mind-Blowing Stories',
      description: 'Stories that shattered my perception of reality',
      icon: '🤯',
      gradient: 'from-purple-600 to-pink-500',
      items: items.filter((i) => i.personalRating && i.personalRating >= 8.5),
    },
    {
      id: 'masterpieces',
      name: 'Masterpieces',
      description: 'The absolute best of the best',
      icon: '🏆',
      gradient: 'from-yellow-500 to-orange-500',
      items: items.filter((i) => i.personalRating && i.personalRating >= 9),
    },
    {
      id: 'peak-fiction',
      name: 'Peak Fiction',
      description: 'Storytelling at its finest',
      icon: '📚',
      gradient: 'from-blue-500 to-cyan-500',
      items: items.filter((i) => i.personalRating && i.personalRating >= 8),
    },
  ];

  const allCollections = [...predefinedCollections, ...collections];

  return (
    <div className="min-h-screen bg-black pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 pt-24"
        >
          <div className="flex items-center gap-3 mb-4">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            >
              <Sparkles className="w-8 h-8 text-purple-500" />
            </motion.div>
            <h1 className="text-4xl font-bold text-white">Collections</h1>
          </div>
          <p className="text-gray-400 text-lg">Curated collections of meaningful content</p>
        </motion.div>

        {allCollections.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <div className="bg-white/5 border border-white/10 rounded-3xl p-16 max-w-2xl mx-auto backdrop-blur-sm">
              <Folder className="w-20 h-20 text-gray-600 mx-auto mb-6" />
              <h2 className="text-2xl font-bold text-white mb-4">Create Your First Collection</h2>
              <p className="text-gray-400 mb-8">
                Build worlds, memories and recommendations worth sharing.
              </p>
              <Link
                href="/admin"
                className="px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-500 text-white rounded-full font-semibold inline-flex items-center gap-2 hover:opacity-90 transition-opacity"
              >
                Create Collection
                <ChevronRight className="w-5 h-5" />
              </Link>
            </div>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allCollections.map((collection, index) => {
              const collectionItems = (collection as any).items || filterByCollection(collection.id);
              const gradient = (collection as any).gradient || 'from-purple-600 to-pink-500';
              const icon = (collection as any).icon || '📁';

              if (collectionItems.length === 0) return null;

              return (
                <motion.div
                  key={collection.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link href={`/collections/${collection.id}`}>
                    <div className="h-72 relative overflow-hidden rounded-3xl bg-white/5 border border-white/10 backdrop-blur-sm group hover:border-white/20 transition-all">
                      {/* Gradient Background */}
                      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-20 group-hover:opacity-30 transition-opacity duration-500`} />
                      
                      {/* Icon */}
                      <div className="absolute top-6 left-6 text-7xl group-hover:scale-110 transition-transform duration-500">{icon}</div>
                      
                      {/* Content */}
                      <div className="absolute bottom-0 left-0 right-0 p-6">
                        <h3 className="text-2xl font-bold text-white mb-2">{collection.name}</h3>
                        <p className="text-gray-300 text-sm mb-4 line-clamp-2">{collection.description}</p>
                        <div className="flex items-center gap-2 text-gray-400 text-sm">
                          <Film className="w-4 h-4" />
                          <span>{collectionItems.length} items</span>
                        </div>
                      </div>

                      {/* Hover Effect */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      
                      {/* Explore Button */}
                      <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                        <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center">
                          <ChevronRight className="w-6 h-6 text-white" />
                        </div>
                      </div>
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
