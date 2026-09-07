'use client';

import { useMediaStore } from '@/store/mediaStore';
import { MediaCard } from '@/components/media/MediaCard';

export default function SeriesPage() {
  const { filterByType } = useMediaStore();
  const series = filterByType('series');

  return (
    <div className="container mx-auto px-4">
      <h1 className="text-4xl font-bold text-white mb-8">Web Series</h1>
      
      {series.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-400 mb-4">No series in your archive yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {series.map((item) => (
            <MediaCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
