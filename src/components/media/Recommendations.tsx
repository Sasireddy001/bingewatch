'use client';

import { useMediaStore } from '@/store/mediaStore';
import { Lightbulb, ArrowRight } from 'lucide-react';
import MediaCard from '@/components/ui/MediaCard';
import { useState, useEffect } from 'react';

export function Recommendations({ itemId }: { itemId: string }) {
  const { getRecommendations, items } = useMediaStore();
  const [recommendations, setRecommendations] = useState<any[]>([]);

  useEffect(() => {
    const recs = getRecommendations(itemId, 5);
    setRecommendations(recs);
  }, [itemId, getRecommendations]);

  if (recommendations.length === 0) {
    return null;
  }

  const recommendedItems = recommendations
    .map((rec) => items.find((item) => item.id === rec.itemId))
    .filter(Boolean);

  if (recommendedItems.length === 0) {
    return null;
  }

  return (
    <div className="glass-card rounded-2xl p-6">
      <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
        <Lightbulb className="w-5 h-5 text-yellow-400" />
        Recommended for You
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {recommendedItems.map((item: any) => (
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
