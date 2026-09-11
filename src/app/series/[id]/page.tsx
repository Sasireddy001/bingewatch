'use client';

import { useMediaStore } from '@/store/mediaStore';
import { useParams } from 'next/navigation';
import MediaDetailPage from '@/components/media/MediaDetailPage';
import { useState } from 'react';

export default function SeriesDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const { items, updateItem } = useMediaStore();
  
  if (!id) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2">Invalid ID</h2>
        </div>
      </div>
    );
  }

  const item = items?.find((i: any) => i?.id === id);
  const [isFavorite, setIsFavorite] = useState(item?.isFavorite || false);

  if (!item) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2">Series not found</h2>
          <p className="text-[var(--text-secondary)]">This series doesn't exist in your archive.</p>
        </div>
      </div>
    );
  }

  const toggleFavorite = async () => {
    setIsFavorite(!isFavorite);
    await updateItem(item.id, { isFavorite: !isFavorite });
  };

  return (
    <MediaDetailPage
      item={item}
      mediaType="series"
      onToggleFavorite={toggleFavorite}
      isFavorite={isFavorite}
      backLink="/series"
      backLabel="Series"
    />
  );
}
