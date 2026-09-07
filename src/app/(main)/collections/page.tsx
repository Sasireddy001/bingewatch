'use client';

import { useMediaStore } from '@/store/mediaStore';
import { Folder, Sparkles, ChevronRight, Film, Tv, Gamepad2, Heart, Star, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';

export default function CollectionsPage() {
  const { collections, filterByCollection, items } = useMediaStore();

  // Predefined Netflix-style collections
  const predefinedCollections = [
    {
      id: 'mind-blowing',
      name: 'Mind-Blowing Stories',
      description: 'Stories that shattered my perception of reality',
      icon: '🤯',
      gradient: 'from-purple-500 to-pink-500',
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
      id: 'late-night',
      name: 'Late Night Watches',
      description: 'Perfect for those sleepless nights',
      icon: '🌙',
      gradient: 'from-indigo-500 to-purple-500',
      items: items.filter((i) => i.type === 'movie' || i.type === 'series'),
    },
    {
      id: 'comfort',
      name: 'Comfort Favorites',
      description: 'Stories I return to again and again',
      icon: '☕',
      gradient: 'from-amber-500 to-orange-500',
      items: items.filter((i) => i.isFavorite),
    },
    {
      id: 'peak-fiction',
      name: 'Peak Fiction',
      description: 'Storytelling at its finest',
      icon: '📚',
      gradient: 'from-blue-500 to-cyan-500',
      items: items.filter((i) => i.personalRating && i.personalRating >= 8),
    },
    {
      id: 'perfect-endings',
      name: 'Perfect Endings',
      description: 'Stories that concluded beautifully',
      icon: '✨',
      gradient: 'from-green-500 to-emerald-500',
      items: items.filter((i) => i.status === 'completed' && i.personalRating && i.personalRating >= 8),
    },
    {
      id: 'scifi-classics',
      name: 'Science Fiction Classics',
      description: 'Visions of the future that became timeless',
      icon: '🚀',
      gradient: 'from-cyan-500 to-blue-500',
      items: items.filter((i) => i.genres?.some((g: string) => g.toLowerCase().includes('sci'))),
    },
    {
      id: 'emotional',
      name: 'Emotional Journeys',
      description: 'Stories that touched my soul',
      icon: '�',
      gradient: 'from-pink-500 to-rose-500',
      items: items.filter((i) => i.personalRating && i.personalRating >= 7.5),
    },
  ];

  const allCollections = [...predefinedCollections, ...collections];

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
          <p className="text-gray-400 text-lg">Curated collections of meaningful content</p>
        </motion.div>

        {allCollections.length === 0 ? (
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
            {allCollections.map((collection, index) => {
              const collectionItems = (collection as any).items || filterByCollection(collection.id);
              const gradient = (collection as any).gradient || 'from-purple-500 to-pink-500';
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
                    <div className="collection-card h-72 relative overflow-hidden rounded-3xl glass-card group">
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
