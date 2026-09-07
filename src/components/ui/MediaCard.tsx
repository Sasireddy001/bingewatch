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
        className="group relative flex flex-col w-full overflow-hidden rounded-xl bg-neutral-900 border border-neutral-800 hover:border-neutral-700 transition-all duration-300"
      >
        {/* Poster - Compact */}
        <div className="relative aspect-[2/3] w-full overflow-hidden bg-neutral-950">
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
            <div className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/70 backdrop-blur-sm flex items-center gap-0.5">
              <Star className="w-2.5 h-2.5 text-yellow-400 fill-current" />
              <span className="text-[10px] font-semibold text-white">{rating}</span>
            </div>
          )}
        </div>

        {/* Content - Compact */}
        <div className="p-2">
          <h3
            className="font-semibold text-white text-xs mb-0.5 line-clamp-1"
            style={{ fontFamily: 'var(--font-body)' }}
          >
            {title}
          </h3>

          {year && (
            <p
              className="text-[10px] text-gray-400 mb-0.5"
              style={{ fontFamily: 'var(--font-body)' }}
            >
              {year}
            </p>
          )}

          {collections && collections.length > 0 && (
            <div className="flex flex-wrap gap-0.5">
              {collections.slice(0, 1).map((collection) => (
                <span
                  key={collection}
                  className="text-[10px] px-1.5 py-0.5 rounded bg-neutral-800 text-gray-400"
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
