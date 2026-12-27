'use client';

import { useEffect, useState, useMemo } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import MediaCard from '@/components/ui/MediaCard';
import { Heart } from 'lucide-react';
import { motion } from 'framer-motion';

export default function FavoritesPage() {
  const { items } = useMediaStoreV2();
  const [isMounted, setIsMounted] = useState(false);

  // Prevent hydration mismatch
  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return null;
  }

  const favorites = useMemo(() => items.filter((item) => item.isFavorite), [items]);

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0a0a0a', paddingBottom: '48px', paddingTop: 'clamp(64px, 8vw, 96px)' }}>
      <div style={{ maxWidth: '1600px', margin: '0 auto', padding: '0 16px' }}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginBottom: '32px' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <Heart style={{ width: '24px', height: '24px', color: '#ec4899', fill: '#ec4899' }} />
            <h1 
              style={{ 
                fontSize: 'clamp(28px, 3.5vw, 36px)',
                fontWeight: 'bold',
                color: '#fafafa',
                fontFamily: 'Inter, sans-serif'
              }}
            >
              Favorites
            </h1>
          </div>
          <p 
            style={{ 
              color: '#9ca3af',
              fontSize: 'clamp(14px, 1.6vw, 18px)',
              fontFamily: 'Inter, sans-serif'
            }}
          >
            Your personal favorites ({favorites.length} items)
          </p>
        </motion.div>
      
        {favorites.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ textAlign: 'center', padding: '80px 0' }}
          >
            <div style={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '16px', padding: '48px', maxWidth: '32rem', margin: '0 auto' }}>
              <Heart style={{ width: '64px', height: '64px', color: '#525252', margin: '0 auto 24px' }} />
              <h2 
                style={{ 
                  fontSize: '24px',
                  fontWeight: 'bold',
                  color: '#fafafa',
                  marginBottom: '16px',
                  fontFamily: 'Inter, sans-serif'
                }}
              >
                No favorites yet
              </h2>
              <p 
                style={{ 
                  color: '#9ca3af',
                  fontSize: '16px',
                  marginBottom: '32px',
                  fontFamily: 'Inter, sans-serif'
                }}
              >
                Mark items as favorites to see them here.
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '16px', justifyContent: 'start' }}
          >
            {favorites.map((item, index) => (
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
