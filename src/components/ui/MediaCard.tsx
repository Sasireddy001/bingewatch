'use client';

import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import Link from 'next/link';

interface MediaCardProps {
  id: string;
  title: string;
  poster: string;
  banner: string;
  type: string;
  rating?: number;
  year?: number;
  whyItMattered?: string;
  collections?: string[];
}

export default function MediaCard({
  id,
  title,
  poster,
  banner,
  type,
  rating,
  year,
  whyItMattered,
  collections,
}: MediaCardProps) {
  // Convert type to plural for routing
  const getTypePath = (type: string) => {
    const typeMap: Record<string, string> = {
      'movie': 'movies',
      'anime': 'anime',
      'series': 'series',
      'game': 'games',
    };
    return typeMap[type] || type;
  };

  return (
    <Link href={`/${getTypePath(type)}/${id}`}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -4, scale: 1.02 }}
        transition={{ duration: 0.2 }}
        className="group relative overflow-hidden rounded-[var(--card-radius)] bg-[var(--bg-secondary)] border border-[var(--border-primary)] hover:border-[var(--border-secondary)] transition-all duration-[var(--transition-base)]"
        style={{ width: 'var(--card-poster-width-md)' }}
      >
        {/* Poster - Compact */}
        <div className="relative aspect-[var(--card-poster-ratio)] overflow-hidden">
          <img
            src={poster}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
          
          {/* Subtle Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
          
          {/* Rating Badge - Minimal */}
          {rating && (
            <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-black/70 backdrop-blur-sm flex items-center gap-1">
              <Star className="w-3 h-3 text-yellow-400 fill-current" />
              <span className="text-xs font-semibold text-white">{rating}</span>
            </div>
          )}
        </div>

        {/* Content - Compact */}
        <div className="p-[var(--card-padding)]">
          <h3 
            className="font-semibold text-[var(--text-primary)] text-sm mb-1 line-clamp-1"
            style={{ fontFamily: 'var(--font-body)' }}
          >
            {title}
          </h3>
          
          {year && (
            <p 
              className="text-xs text-[var(--text-tertiary)] mb-1"
              style={{ fontFamily: 'var(--font-body)' }}
            >
              {year}
            </p>
          )}

          {collections && collections.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {collections.slice(0, 1).map((collection) => (
                <span
                  key={collection}
                  className="text-xs px-2 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--text-tertiary)]"
                  style={{ fontFamily: 'var(--font-body)' }}
                >
                  {collection}
                </span>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </Link>
  );
}
