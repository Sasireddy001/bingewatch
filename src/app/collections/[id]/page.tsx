'use client';

import React from 'react';
import { useMediaStore } from '@/store/mediaStore';
import { useParams } from 'next/navigation';
import { ArrowLeft, Star, Award } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import MediaCard from '@/components/ui/MediaCard';

export default function CollectionDetailPage() {
  const params = useParams();
  const { items, filterByCollection, collections } = useMediaStore();
  const id = params.id as string;
  
  // Show loading state if params is not ready
  if (!id) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
        <div className="text-[var(--text-secondary)]">Loading collection...</div>
      </div>
    );
  }
  
  // Show loading state if store is not ready
  if (items.length === 0 && collections.length === 0) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
        <div className="text-[var(--text-secondary)]">Loading items...</div>
      </div>
    );
  }
  
  // Find the collection
  const predefinedCollections = [
    {
      id: 'mind-blowing',
      name: 'Mind-Blowing Stories',
      description: 'Stories that shattered my perception of reality',
      icon: '🤯',
      gradient: 'from-purple-600 to-pink-500',
    },
    {
      id: 'masterpieces',
      name: 'Masterpieces',
      description: 'The absolute best of the best',
      icon: '🏆',
      gradient: 'from-yellow-500 to-orange-500',
    },
    {
      id: 'peak-fiction',
      name: 'Peak Fiction',
      description: 'Storytelling at its finest',
      icon: '📚',
      gradient: 'from-blue-500 to-cyan-500',
    },
  ];

  const collection = predefinedCollections.find(c => c.id === id) || 
                    collections.find(c => c.id === id);
  
  // Calculate items for predefined collections
  let collectionItems: any[] = [];
  if (collection) {
    const predefined = predefinedCollections.find(c => c.id === id);
    if (predefined) {
      // Calculate items based on predefined collection logic
      if (id === 'mind-blowing') {
        collectionItems = items.filter((i) => i.personalRating && i.personalRating >= 8.5);
      } else if (id === 'masterpieces') {
        collectionItems = items.filter((i) => i.personalRating && i.personalRating >= 9);
      } else if (id === 'peak-fiction') {
        collectionItems = items.filter((i) => i.personalRating && i.personalRating >= 8);
      }
    } else {
      collectionItems = filterByCollection(id);
    }
  }

  if (!collection) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-4">Collection Not Found: {id}</h1>
          <Link href="/collections" className="text-[var(--color-primary-500)] hover:underline">
            Back to Collections
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Link 
            href="/collections"
            className="inline-flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Collections
          </Link>
          
          <div className="flex items-center gap-4 mb-4">
            <div className="text-6xl">{collection.icon}</div>
            <div>
              <h1 
                className="font-bold text-[var(--text-primary)]"
                style={{ 
                  fontSize: 'var(--font-size-heading-xl)',
                  fontFamily: 'var(--font-heading)'
                }}
              >
                {collection.name}
              </h1>
              <p 
                className="text-[var(--text-secondary)]"
                style={{ 
                  fontSize: 'var(--font-size-body-md)',
                  fontFamily: 'var(--font-body)'
                }}
              >
                {collection.description}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 text-[var(--text-tertiary)]">
            <span className="text-sm">{collectionItems.length} items</span>
          </div>
        </motion.div>

        {collectionItems.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <div className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl p-12 max-w-2xl mx-auto">
              <Award className="w-16 h-16 text-[var(--text-tertiary)] mx-auto mb-6" />
              <h2 
                className="font-bold text-[var(--text-primary)] mb-4"
                style={{ 
                  fontSize: 'var(--font-size-heading-lg)',
                  fontFamily: 'var(--font-heading)'
                }}
              >
                No items in this collection yet
              </h2>
              <p 
                className="text-[var(--text-secondary)]"
                style={{ 
                  fontSize: 'var(--font-size-body-md)',
                  fontFamily: 'var(--font-body)'
                }}
              >
                Add content to see it here.
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-3 sm:grid-cols-[repeat(auto-fill,minmax(70px,90px))] gap-2 sm:gap-2 justify-start"
          >
            {collectionItems.map((item: any, index: number) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * index }}
              >
                <MediaCard
                  id={item.id}
                  title={item.title}
                  poster={item.poster}
                  banner={item.banner}
                  type={item.type}
                  rating={item.personalRating}
                  year={item.releaseYear}
                  whyItMattered={item.whyItMattered}
                  collections={item.collections}
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
