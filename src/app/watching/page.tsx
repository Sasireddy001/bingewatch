'use client';

import { useMediaStore } from '@/store/mediaStore';
import MediaCard from '@/components/ui/MediaCard';
import { Clock } from 'lucide-react';

export default function WatchingPage() {
  const { items } = useMediaStore();
  const watching = items.filter((item) => item.status === 'watching' || item.status === 'playing');

  return (
    <div style={{ width: '100%', maxWidth: '80rem', margin: '0 auto', padding: 'clamp(32px, 4vw, 48px) 24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px' }}>
        <Clock style={{ width: '32px', height: '32px', color: '#a855f7' }} />
        <h1 style={{ fontSize: 'clamp(28px, 3.5vw, 36px)', fontWeight: 'bold', color: '#fafafa', fontFamily: 'Inter, sans-serif' }}>
          Currently Watching / Playing
        </h1>
      </div>
      
      {watching.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <Clock style={{ width: '64px', height: '64px', color: '#525252', margin: '0 auto 16px' }} />
          <p style={{ color: '#9ca3af', marginBottom: '16px', fontSize: '16px', fontFamily: 'Inter, sans-serif' }}>Nothing in progress.</p>
          <p style={{ color: '#737373', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>Mark items as "Watching" or "Playing" to see them here.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 180px))', gap: '12px', justifyContent: 'start' }}>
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
