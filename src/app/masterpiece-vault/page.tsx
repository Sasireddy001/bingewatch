'use client';

import { useEffect, useState, useMemo } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { Award, Star, Play } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import MediaCard from '@/components/ui/MediaCard';

export default function MasterpieceVaultPage() {
  const { items } = useMediaStoreV2();
  const [isMounted, setIsMounted] = useState(false);

  // Prevent hydration mismatch
  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return null;
  }

  const masterpieces = useMemo(() => items.filter((item) => (item.collections || []).includes('Masterpieces')), [items]);

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0a0a0a', paddingBottom: '48px', paddingTop: 'clamp(64px, 8vw, 96px)' }}>
      <div style={{ maxWidth: '1600px', margin: '0 auto', padding: '0 16px' }}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginBottom: '48px', textAlign: 'center' }}
        >
          <div style={{ display: 'inline-block', marginBottom: '24px' }}>
            <Award style={{ width: '64px', height: '64px', color: '#a855f7' }} />
          </div>
          <h1 
            style={{ 
              fontWeight: 'bold',
              color: '#fafafa',
              marginBottom: '16px',
              fontSize: 'clamp(36px, 4.5vw, 48px)',
              fontFamily: 'Inter, sans-serif'
            }}
          >
            Masterpiece Vault
          </h1>
          <p 
            style={{ 
              color: '#9ca3af',
              maxWidth: '48rem',
              margin: '0 auto',
              fontSize: 'clamp(16px, 2vw, 20px)',
              fontFamily: 'Inter, sans-serif'
            }}
          >
            The sacred collection of content that achieved perfection.
          </p>
          <div style={{ width: '96px', height: '4px', background: 'linear-gradient(135deg, #a855f7 0%, #ec4899 100%)', margin: '32px auto 0' }} />
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '24px', marginBottom: '48px' }}
        >
          <div style={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '16px', padding: '24px', textAlign: 'center' }}>
            <p 
              style={{ 
                fontWeight: 'bold',
                color: '#fafafa',
                marginBottom: '8px',
                fontSize: 'clamp(32px, 4vw, 48px)',
                fontFamily: 'Inter, sans-serif'
              }}
            >
              {masterpieces.length}
            </p>
            <p 
              style={{ 
                color: '#9ca3af',
                fontSize: '14px',
                fontFamily: 'Inter, sans-serif'
              }}
            >
              Masterpieces
            </p>
          </div>
          <div style={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '16px', padding: '24px', textAlign: 'center' }}>
            <p 
              style={{ 
                fontWeight: 'bold',
                color: '#fafafa',
                marginBottom: '8px',
                fontSize: 'clamp(32px, 4vw, 48px)',
                fontFamily: 'Inter, sans-serif'
              }}
            >
              {masterpieces.length > 0 ? (masterpieces.reduce((acc, item) => acc + (item.personalRating || 0), 0) / masterpieces.length).toFixed(1) : '0'}
            </p>
            <p 
              style={{ 
                color: '#9ca3af',
                fontSize: '14px',
                fontFamily: 'Inter, sans-serif'
              }}
            >
              Avg Rating
            </p>
          </div>
        </motion.div>

        {/* Masterpieces Grid */}
        {masterpieces.length > 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '16px', justifyContent: 'start' }}
          >
            {masterpieces.map((item, index) => (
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
                  isMasterpiece={true}
                  showFullDetails={true}
                />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ textAlign: 'center', padding: '80px 0' }}
          >
            <div style={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '16px', padding: '48px', maxWidth: '32rem', margin: '0 auto' }}>
              <Award style={{ width: '64px', height: '64px', color: '#525252', margin: '0 auto 24px' }} />
              <h2 
                style={{ 
                  fontSize: '24px',
                  fontWeight: 'bold',
                  color: '#fafafa',
                  marginBottom: '16px',
                  fontFamily: 'Inter, sans-serif'
                }}
              >
                No masterpieces yet
              </h2>
              <p 
                style={{ 
                  color: '#9ca3af',
                  fontSize: '16px',
                  marginBottom: '32px',
                  fontFamily: 'Inter, sans-serif'
                }}
              >
                Rate your content 9.0 or higher to add it to the vault.
              </p>
            </div>
          </motion.div>
        )}

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          style={{ textAlign: 'center', marginTop: '64px' }}
        >
          <Link
            href="/"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '12px 24px', background: 'linear-gradient(135deg, #a855f7 0%, #ec4899 100%)', color: '#fafafa', borderRadius: '8px', fontWeight: '600', fontSize: '14px', fontFamily: 'Inter, sans-serif', textDecoration: 'none', transition: 'opacity 0.2s' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = '0.9';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = '1';
            }}
          >
            <Play style={{ width: '20px', height: '20px' }} />
            Return to Home
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
