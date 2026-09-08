'use client';

import { useMediaStore } from '@/store/mediaStore';
import { Folder, Sparkles, Film } from 'lucide-react';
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
    <div className="min-h-screen bg-[#0a0a0a] pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <div className="flex items-center gap-3 mb-4">
            <Sparkles className="w-6 h-6 text-[#a855f7]" />
            <h1 
              className="font-bold text-[#fafafa]"
              style={{ 
                fontSize: '2.25rem',
                fontFamily: 'Manrope, sans-serif'
              }}
            >
              Collections
            </h1>
          </div>
          <p 
            className="text-[#a3a3a3]"
            style={{ 
              fontSize: '1rem',
              fontFamily: 'Inter, sans-serif'
            }}
          >
            Curated collections of meaningful content
          </p>
        </motion.div>

        {allCollections.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <div className="bg-[#171717] border border-[#262626] rounded-xl p-12 max-w-2xl mx-auto">
              <Folder className="w-16 h-16 text-[#737373] mx-auto mb-6" />
              <h2 
                className="font-bold text-[#fafafa] mb-4"
                style={{ 
                  fontSize: '1.875rem',
                  fontFamily: 'Manrope, sans-serif'
                }}
              >
                Create Your First Collection
              </h2>
              <p 
                className="text-[#a3a3a3] mb-8"
                style={{ 
                  fontSize: '1rem',
                  fontFamily: 'Inter, sans-serif'
                }}
              >
                Build worlds, memories and recommendations worth sharing.
              </p>
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#a855f7] to-[#ec4899] text-[#fafafa] rounded-lg font-semibold hover:opacity-90 transition-opacity"
                style={{ fontFamily: 'Inter, sans-serif' }}
              >
                Create Collection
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
                  <a href={`/collections/${collection.id}`} className="block">
                    <div className="h-44 relative overflow-hidden rounded-xl bg-[#171717] border border-[#262626] group hover:border-[#404040] transition-all">
                      {/* Gradient Background */}
                      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-10 group-hover:opacity-15 transition-opacity duration-300`} />
                      
                      {/* Icon */}
                      <div className="absolute top-4 left-4 text-4xl group-hover:scale-110 transition-transform duration-300">{icon}</div>
                      
                      {/* Content */}
                      <div className="absolute bottom-0 left-0 right-0 p-4">
                        <h3 
                          className="font-bold text-[#fafafa] mb-1 text-lg"
                          style={{ fontFamily: 'Manrope, sans-serif' }}
                        >
                          {collection.name}
                        </h3>
                        <p 
                          className="text-[#a3a3a3] text-sm mb-3 line-clamp-2"
                          style={{ fontFamily: 'Inter, sans-serif' }}
                        >
                          {collection.description}
                        </p>
                        <div className="flex items-center gap-2 text-[#737373] text-sm">
                          <Film className="w-4 h-4" />
                          <span style={{ fontFamily: 'Inter, sans-serif' }}>{collectionItems.length} items</span>
                        </div>
                      </div>
                    </div>
                  </a>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
