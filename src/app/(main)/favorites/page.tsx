'use client';

import { useMediaStore } from '@/store/mediaStore';
import { MediaCard } from '@/components/media/MediaCard';
import { Heart } from 'lucide-react';

export default function FavoritesPage() {
  const { items } = useMediaStore();
  const favorites = items.filter((item) => item.isFavorite);

  return (
    <div className="container mx-auto px-4">
      <div className="flex items-center gap-3 mb-8">
        <Heart className="w-8 h-8 text-red-400 fill-current" />
        <h1 className="text-4xl font-bold text-white">Favorites</h1>
      </div>
      
      {favorites.length === 0 ? (
        <div className="text-center py-20">
          <Heart className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 mb-4">No favorites yet.</p>
          <p className="text-gray-500 text-sm">Mark items as favorites to see them here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {favorites.map((item) => (
            <MediaCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
