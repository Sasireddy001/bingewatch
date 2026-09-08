'use client';

import { useMediaStore } from '@/store/mediaStore';
import { useParams } from 'next/navigation';
import { ArrowLeft, Award } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import MediaCard from '@/components/ui/MediaCard';
import { MediaItem } from '@/types/media';

export default function CollectionDetailPage() {
  const params = useParams();
  const { items, filterByCollection, collections } = useMediaStore();
  const id = params.id as string;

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
  let collectionItems: MediaItem[] = [];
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
      <div style={{ minHeight: '100vh', backgroundColor: '#0a0a0a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#fafafa', marginBottom: '16px' }}>Collection Not Found: {id}</h1>
          <Link href="/collections" style={{ color: '#a855f7', textDecoration: 'underline' }}>
            Back to Collections
          </Link>
        </div>
      </div>
    );
  }

  const gradient = (collection as { gradient?: string }).gradient || 'from-purple-600 to-pink-500';

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0a0a0a', paddingBottom: '48px', paddingTop: '96px' }}>
      <div style={{ maxWidth: '80rem', margin: '0 auto', padding: '16px' }}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginBottom: '32px' }}
        >
          <Link
            href="/collections"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              color: '#a3a3a3',
              marginBottom: '24px',
              textDecoration: 'none',
              transition: 'color 0.3s',
              marginTop: '32px'
            }}
          >
            <ArrowLeft style={{ width: '16px', height: '16px' }} />
            Back to Collections
          </Link>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
            <div style={{ fontSize: '96px' }}>{collection.icon}</div>
            <div>
              <h1 
                style={{ 
                  fontWeight: 'bold',
                  color: '#fafafa',
                  fontSize: '2.25rem',
                  fontFamily: 'Manrope, sans-serif'
                }}
              >
                {collection.name}
              </h1>
              <p 
                style={{ 
                  color: '#a3a3a3',
                  fontSize: '1rem',
                  fontFamily: 'Inter, sans-serif'
                }}
              >
                {collection.description}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', color: '#737373' }}>
            <span style={{ fontSize: '14px' }}>{collectionItems.length} items</span>
          </div>
        </motion.div>

        {collectionItems.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ textAlign: 'center', padding: '80px 0' }}
          >
            <div style={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '12px', padding: '48px', maxWidth: '42rem', margin: '0 auto' }}>
              <Award style={{ width: '64px', height: '64px', color: '#737373', margin: '0 auto 24px' }} />
              <h2 
                style={{ 
                  fontWeight: 'bold',
                  color: '#fafafa',
                  marginBottom: '16px',
                  fontSize: '1.875rem',
                  fontFamily: 'Manrope, sans-serif'
                }}
              >
                No items in this collection yet
              </h2>
              <p 
                style={{ 
                  color: '#a3a3a3',
                  fontSize: '1rem',
                  fontFamily: 'Inter, sans-serif'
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
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 180px))', gap: '12px', justifyContent: 'start' }}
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
