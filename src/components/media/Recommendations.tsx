'use client';

import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { Lightbulb, ArrowRight } from 'lucide-react';
import MediaCard from '@/components/ui/MediaCard';
import { useState, useEffect } from 'react';

export function Recommendations({ itemId }: { itemId: string }) {
  const { items } = useMediaStoreV2();
  const [recommendations, setRecommendations] = useState<any[]>([]);

  useEffect(() => {
    // Simple recommendation logic: items with same genre or type
    const currentItem = items.find(item => item.id === itemId);
    if (!currentItem) return;

    const recs = items
      .filter(item => item.id !== itemId && item.type === currentItem.type)
      .slice(0, 5);

    setRecommendations(recs);
  }, [itemId, items]);

  if (recommendations.length === 0) {
    return null;
  }

  return (
    <div className="glass-card rounded-2xl p-6">
      <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
        <Lightbulb className="w-5 h-5 text-yellow-400" />
        Recommended for You
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {recommendations.map((item: any) => (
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
    </div>
  );
}
