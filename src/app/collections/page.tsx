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
    <div className="min-h-screen bg-[var(--bg-primary)] pb-12">
      <div className="max-w-[var(--container-xl)] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <div className="flex items-center gap-3 mb-4">
            <Sparkles className="w-6 h-6 text-[var(--color-primary-500)]" />
            <h1 
              className="font-bold text-[var(--text-primary)]"
              style={{ 
                fontSize: 'var(--font-size-heading-xl)',
                fontFamily: 'var(--font-heading)'
              }}
            >
              Collections
            </h1>
          </div>
          <p 
            className="text-[var(--text-secondary)]"
            style={{ 
              fontSize: 'var(--font-size-body-md)',
              fontFamily: 'var(--font-body)'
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
            <div className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl p-12 max-w-2xl mx-auto">
              <Folder className="w-16 h-16 text-[var(--text-tertiary)] mx-auto mb-6" />
              <h2 
                className="font-bold text-[var(--text-primary)] mb-4"
                style={{ 
                  fontSize: 'var(--font-size-heading-lg)',
                  fontFamily: 'var(--font-heading)'
                }}
              >
                Create Your First Collection
              </h2>
              <p 
                className="text-[var(--text-secondary)] mb-8"
                style={{ 
                  fontSize: 'var(--font-size-body-md)',
                  fontFamily: 'var(--font-body)'
                }}
              >
                Build worlds, memories and recommendations worth sharing.
              </p>
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[var(--color-primary-500)] to-[var(--color-accent-500)] text-[var(--text-primary)] rounded-lg font-semibold hover:opacity-90 transition-opacity"
                style={{ fontFamily: 'var(--font-body)' }}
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
                  <Link href={`/collections/${collection.id}`}>
                    <div className="h-48 relative overflow-hidden rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-primary)] group hover:border-[var(--border-secondary)] transition-all">
                      {/* Gradient Background */}
                      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-10 group-hover:opacity-15 transition-opacity duration-300`} />
                      
                      {/* Icon */}
                      <div className="absolute top-4 left-4 text-4xl group-hover:scale-110 transition-transform duration-300">{icon}</div>
                      
                      {/* Content */}
                      <div className="absolute bottom-0 left-0 right-0 p-4">
                        <h3 
                          className="font-bold text-[var(--text-primary)] mb-1"
                          style={{ 
                            fontSize: 'var(--font-size-heading-md)',
                            fontFamily: 'var(--font-heading)'
                          }}
                        >
                          {collection.name}
                        </h3>
                        <p 
                          className="text-[var(--text-secondary)] text-sm mb-3 line-clamp-2"
                          style={{ fontFamily: 'var(--font-body)' }}
                        >
                          {collection.description}
                        </p>
                        <div className="flex items-center gap-2 text-[var(--text-tertiary)] text-sm">
                          <Film className="w-4 h-4" />
                          <span style={{ fontFamily: 'var(--font-body)' }}>{collectionItems.length} items</span>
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
