'use client';

import { useEffect, useState } from 'react';
import { useMediaStore } from '@/store/mediaStore';
import { useParams } from 'next/navigation';
import { ArrowLeft, Award } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import MediaCard from '@/components/ui/MediaCard';
import { MediaItem } from '@/types/media';

export default function CollectionDetailPage() {
  const params = useParams();
  const { items, collections } = useMediaStore();
  const [isMounted, setIsMounted] = useState(false);
  const id = params.id as string;

  // Prevent hydration mismatch
  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return null;
  }

  // Find the collection by ID or name (for backward compatibility)
  const collection = collections.find(c => c.id === id) || collections.find(c => c.name === id);

  if (!collection) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#0a0a0a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#fafafa', marginBottom: '16px' }}>Collection Not Found</h1>
          <p style={{ color: '#9ca3af', marginBottom: '16px' }}>ID: {id}</p>
          <Link href="/collections" style={{ color: '#a855f7', textDecoration: 'underline' }}>
            Back to Collections
          </Link>
        </div>
      </div>
    );
  }

  // Filter items by collection name
  const collectionItems = items.filter(item => item.collections && item.collections.includes(collection.name));

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0a0a0a', paddingBottom: '48px', paddingTop: 'clamp(64px, 8vw, 96px)' }}>
      <div style={{ maxWidth: '1600px', margin: '0 auto', padding: '0 16px' }}>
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
                  fontFamily: 'Inter, sans-serif'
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
                  fontFamily: 'Inter, sans-serif'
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
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '16px', justifyContent: 'start' }}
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
