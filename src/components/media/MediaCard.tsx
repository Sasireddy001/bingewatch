'use client';

import { motion } from 'framer-motion';
import { Star, Heart } from 'lucide-react';
import Link from 'next/link';
import { MediaItem } from '@/types/media';

interface MediaCardProps {
  item: MediaItem;
}

export function MediaCard({ item }: MediaCardProps) {
  return (
    <Link href={`/${item.type}s/${item.id}`}>
      <motion.div
        whileHover={{ scale: 1.05, y: -8 }}
        className="relative group cursor-pointer"
      >
        <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-gradient-to-br from-gray-800 to-gray-900 glass-card">
          {item.poster ? (
            <img
              src={item.poster}
              alt={item.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-800 to-gray-900">
              <div className="text-center p-4">
                <p className="text-white font-medium text-sm line-clamp-2">{item.title}</p>
              </div>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          
          {item.personalRating && (
            <div className="absolute top-2 right-2 bg-yellow-500/90 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-bold text-black">
              ⭐ {item.personalRating}
            </div>
          )}
          
          {item.isFavorite && (
            <div className="absolute top-2 left-2 bg-red-500/90 backdrop-blur-sm p-1.5 rounded-full">
              <Heart className="w-3 h-3 text-white fill-current" />
            </div>
          )}
          
          <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform">
            <h3 className="text-white text-sm font-medium line-clamp-2">{item.title}</h3>
            <p className="text-gray-400 text-xs mt-1 capitalize">{item.type}</p>
            {item.category && (
              <p className="text-purple-400 text-xs mt-0.5">{item.category}</p>
            )}
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
