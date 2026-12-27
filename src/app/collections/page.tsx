'use client';

import { useEffect, useState, useMemo } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { Folder, Sparkles, Film } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { MediaItem, Collection } from '@/types/media';

export default function CollectionsPage() {
  const { collections, filterByCollection, items } = useMediaStoreV2();
  const [isMounted, setIsMounted] = useState(false);

  // Prevent hydration mismatch
  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return null;
  }

  // Use actual collections from the store with memoization
  const allCollections = useMemo(() => collections.map(collection => ({
    ...collection,
    items: items.filter(item => (item.collections || []).includes(collection.name))
  })) as (Collection & { items: MediaItem[] })[], [collections, items]);

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0a0a0a', paddingBottom: '48px' }}>
      <div style={{ maxWidth: '1600px', margin: '0 auto', padding: 'clamp(64px, 8vw, 96px) 16px' }}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginBottom: '48px' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <Sparkles style={{ width: '24px', height: '24px', color: '#a855f7' }} />
            <h1 
              style={{ 
                fontWeight: 'bold',
                color: '#fafafa',
                fontSize: 'clamp(1.5rem, 3vw, 2.25rem)',
                fontFamily: 'Inter, sans-serif'
              }}
            >
              Collections
            </h1>
          </div>
          <p 
            style={{ 
              color: '#a3a3a3',
              fontSize: 'clamp(0.875rem, 1.2vw, 1rem)',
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
            style={{ textAlign: 'center', padding: '80px 0' }}
          >
            <div style={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '12px', padding: '48px', maxWidth: '42rem', margin: '0 auto' }}>
              <Folder style={{ width: '64px', height: '64px', color: '#737373', margin: '0 auto 24px' }} />
              <h2 
                style={{ 
                  fontWeight: 'bold',
                  color: '#fafafa',
                  marginBottom: '16px',
                  fontSize: 'clamp(1.25rem, 2.5vw, 1.875rem)',
                  fontFamily: 'Inter, sans-serif'
                }}
              >
                Create Your First Collection
              </h2>
              <p 
                style={{ 
                  color: '#a3a3a3',
                  marginBottom: '32px',
                  fontSize: 'clamp(0.875rem, 1.2vw, 1rem)',
                  fontFamily: 'Inter, sans-serif'
                }}
              >
                Build worlds, memories and recommendations worth sharing.
              </p>
              <Link
                href="/admin"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '12px 24px',
                  background: 'linear-gradient(135deg, #a855f7 0%, #ec4899 100%)',
                  color: '#fafafa',
                  borderRadius: '8px',
                  fontWeight: '600',
                  fontFamily: 'Inter, sans-serif',
                  textDecoration: 'none'
                }}
              >
                Create Collection
              </Link>
            </div>
          </motion.div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' }}>
            {allCollections.map((collection, index) => {
              const collectionItems = collection.items || filterByCollection(collection.id);
              const color = collection.color || '#a855f7';
              const icon = collection.icon || '📁';

              if (collectionItems.length === 0) return null;

              return (
                <motion.div
                  key={collection.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link href={`/collections/${collection.name}`} style={{ display: 'block', textDecoration: 'none' }}>
                    <div style={{ height: '176px', position: 'relative', overflow: 'hidden', borderRadius: '12px', backgroundColor: '#171717', border: '1px solid #262626', transition: 'all 0.3s' }}>
                      {/* Color Background */}
                      <div style={{ position: 'absolute', inset: 0, background: color, opacity: 0.1 }} />
                      
                      {/* Icon */}
                      <div style={{ position: 'absolute', top: '16px', left: '16px', fontSize: '24px' }}>{icon}</div>
                      
                      {/* Content */}
                      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '16px' }}>
                        <h3 
                          style={{ 
                            fontWeight: 'bold',
                            color: '#fafafa',
                            marginBottom: '4px',
                            fontSize: '18px',
                            fontFamily: 'Inter, sans-serif'
                          }}
                        >
                          {collection.name}
                        </h3>
                        <p 
                          style={{ 
                            color: '#a3a3a3',
                            fontSize: '14px',
                            marginBottom: '12px',
                            fontFamily: 'Inter, sans-serif',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden'
                          }}
                        >
                          {collection.description}
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#737373', fontSize: '14px' }}>
                          <Film style={{ width: '16px', height: '16px' }} />
                          <span style={{ fontFamily: 'Inter, sans-serif' }}>{collectionItems.length} items</span>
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
