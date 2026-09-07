'use client';

import { useMediaStore } from '@/store/mediaStore';
import MediaCard from '@/components/ui/MediaCard';
import { Clock } from 'lucide-react';

export default function WatchingPage() {
  const { items } = useMediaStore();
  const watching = items.filter((item) => item.status === 'watching' || item.status === 'playing');

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-center gap-3 mb-8">
        <Clock className="w-8 h-8 text-purple-400" />
        <h1 className="text-4xl font-bold text-white">Currently Watching / Playing</h1>
      </div>
      
      {watching.length === 0 ? (
        <div className="text-center py-20">
          <Clock className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 mb-4">Nothing in progress.</p>
          <p className="text-gray-500 text-sm">Mark items as "Watching" or "Playing" to see them here.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:gap-6 justify-start"
             style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 220px))' }}>
          {watching.map((item) => (
            <MediaCard
              key={item.id}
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
          ))}
        </div>
      )}
    </div>
  );
}
