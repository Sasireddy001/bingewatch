'use client';

import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { Clock, PlayCircle, CheckCircle, PauseCircle, Calendar } from 'lucide-react';
import { useState } from 'react';

export function WatchHistoryTimeline() {
  const { items } = useMediaStoreV2();
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  const selectedItem = selectedItemId ? items.find((i) => i.id === selectedItemId) : null;

  const allHistory = items
    .flatMap((item) =>
      item.watchHistory.map((entry) => ({
        ...entry,
        itemId: item.id,
        itemTitle: item.title,
        itemType: item.type,
      }))
    )
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 20);

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'started':
        return <PlayCircle className="w-4 h-4 text-green-400" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-blue-400" />;
      case 'paused':
        return <PauseCircle className="w-4 h-4 text-yellow-400" />;
      case 'resumed':
        return <PlayCircle className="w-4 h-4 text-purple-400" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const formatDate = (date: Date) => {
    const d = new Date(date);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="glass-card rounded-2xl p-6">
      <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
        <Clock className="w-5 h-5 text-purple-400" />
        Watch History Timeline
      </h2>

      {allHistory.length === 0 ? (
        <p className="text-gray-400 text-center py-8">No watch history yet</p>
      ) : (
        <div className="space-y-4">
          {allHistory.map((entry, index) => (
            <div
              key={`${entry.itemId}-${index}`}
              className="flex items-start gap-4 p-4 rounded-lg bg-gray-800/30 hover:bg-gray-800/50 transition-colors"
            >
              <div className="mt-1">{getActionIcon(entry.action)}</div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-white font-medium">{entry.itemTitle}</p>
                  <span className="text-gray-500 text-xs capitalize">{entry.itemType}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-400 text-sm">
                  <Calendar className="w-3 h-3" />
                  <span>{formatDate(entry.date)}</span>
                  <span className="capitalize">{entry.action}</span>
                </div>
                {entry.notes && (
                  <p className="text-gray-500 text-sm mt-1 italic">{entry.notes}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
