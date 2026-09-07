'use client';

import Link from 'next/link';
import { Star, Heart, Play } from 'lucide-react';
import { motion } from 'framer-motion';

interface MediaCardProps {
  item: any;
}

export function MediaCard({ item }: MediaCardProps) {
  return (
    <Link href={`/${item.type}s/${item.id}`}>
      <motion.div
        whileHover={{ scale: 1.05, y: -8 }}
        className="poster-card"
      >
        <div className="relative aspect-[2/3] rounded-2xl overflow-hidden bg-gradient-to-br from-gray-800 to-gray-900 glass-card">
          {item.poster ? (
            <img
              src={item.poster}
              alt={item.title}
              className="w-full h-full object-cover transition-transform duration-700"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Play className="w-12 h-12 text-gray-600" />
            </div>
          )}
          
          <div className="poster-overlay" />
          
          {item.personalRating && (
            <div className="rating-badge bg-yellow-500/90 text-black">
              ⭐ {item.personalRating}
            </div>
          )}
          
          {item.isFavorite && (
            <div className="absolute top-3 left-3 bg-red-500/90 backdrop-blur-md p-2 rounded-full">
              <Heart className="w-4 h-4 text-white fill-current" />
            </div>
          )}
          
          <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <h3 className="text-white font-semibold text-lg line-clamp-2 mb-1">{item.title}</h3>
            <p className="text-gray-400 text-sm capitalize">{item.type}</p>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
