'use client';

import { useMediaStore } from '@/store/mediaStore';
import { Award, Star, Play } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import MediaCard from '@/components/ui/MediaCard';

export default function MasterpieceVaultPage() {
  const { items } = useMediaStore();
  const masterpieces = items.filter((item) => item.personalRating && item.personalRating >= 9);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] pb-12">
      <div className="max-w-[var(--container-xl)] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 text-center"
        >
          <div className="inline-block mb-6">
            <Award className="w-16 h-16 text-[var(--color-primary-500)]" />
          </div>
          <h1 
            className="font-bold text-[var(--text-primary)] mb-4"
            style={{ 
              fontSize: 'var(--font-size-display-md)',
              fontFamily: 'var(--font-display)'
            }}
          >
            Masterpiece Vault
          </h1>
          <p 
            className="text-[var(--text-secondary)] max-w-3xl mx-auto font-light"
            style={{ 
              fontSize: 'var(--font-size-heading-lg)',
              fontFamily: 'var(--font-heading)'
            }}
          >
            The sacred collection of content that achieved perfection.
          </p>
          <div className="w-24 h-1 bg-gradient-to-r from-[var(--color-primary-500)] to-[var(--color-accent-500)] mx-auto mt-8" />
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-3 gap-6 mb-12"
        >
          <div className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl p-6 text-center">
            <p 
              className="font-bold text-[var(--text-primary)] mb-2"
              style={{ 
                fontSize: 'var(--font-size-display-lg)',
                fontFamily: 'var(--font-display)'
              }}
            >
              {masterpieces.length}
            </p>
            <p 
              className="text-[var(--text-secondary)]"
              style={{ 
                fontSize: 'var(--font-size-body-sm)',
                fontFamily: 'var(--font-body)'
              }}
            >
              Masterpieces
            </p>
          </div>
          <div className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl p-6 text-center">
            <p 
              className="font-bold text-[var(--text-primary)] mb-2"
              style={{ 
                fontSize: 'var(--font-size-display-lg)',
                fontFamily: 'var(--font-display)'
              }}
            >
              {masterpieces.length > 0 ? (masterpieces.reduce((acc, item) => acc + (item.personalRating || 0), 0) / masterpieces.length).toFixed(1) : '0'}
            </p>
            <p 
              className="text-[var(--text-secondary)]"
              style={{ 
                fontSize: 'var(--font-size-body-sm)',
                fontFamily: 'var(--font-body)'
              }}
            >
              Avg Rating
            </p>
          </div>
          <div className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl p-6 text-center">
            <p 
              className="font-bold text-[var(--text-primary)] mb-2"
              style={{ 
                fontSize: 'var(--font-size-display-lg)',
                fontFamily: 'var(--font-display)'
              }}
            >
              ∞
            </p>
            <p 
              className="text-[var(--text-secondary)]"
              style={{ 
                fontSize: 'var(--font-size-body-sm)',
                fontFamily: 'var(--font-body)'
              }}
            >
              Impact
            </p>
          </div>
        </motion.div>

        {/* Masterpieces Grid */}
        {masterpieces.length > 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4"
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
                />
              </motion.div>
            ))}
          </motion.div>
        ) : (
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
                No masterpieces yet
              </h2>
              <p 
                className="text-[var(--text-secondary)] mb-8"
                style={{ 
                  fontSize: 'var(--font-size-body-md)',
                  fontFamily: 'var(--font-body)'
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
          className="text-center mt-12"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[var(--color-primary-500)] to-[var(--color-accent-500)] text-[var(--text-primary)] rounded-lg font-semibold hover:opacity-90 transition-opacity"
            style={{ fontFamily: 'var(--font-body)' }}
          >
            <Play className="w-5 h-5" />
            Return to Home
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
