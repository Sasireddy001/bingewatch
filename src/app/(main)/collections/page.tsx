'use client';

import { useMediaStore } from '@/store/mediaStore';
import { MediaCard } from '@/components/media/MediaCard';
import { Folder } from 'lucide-react';

export default function CollectionsPage() {
  const { collections, filterByCollection } = useMediaStore();

  return (
    <div className="container mx-auto px-4">
      <div className="flex items-center gap-3 mb-8">
        <Folder className="w-8 h-8 text-purple-400" />
        <h1 className="text-4xl font-bold text-white">Collections</h1>
      </div>
      
      {collections.length === 0 ? (
        <div className="text-center py-20">
          <Folder className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 mb-4">No collections yet.</p>
          <p className="text-gray-500 text-sm">Create collections in the Admin Dashboard to organize your archive.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {collections.map((collection) => {
            const items = filterByCollection(collection.id);
            return (
              <div key={collection.id} className="glass-card rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: collection.color }}
                  />
                  <h2 className="text-2xl font-bold text-white">{collection.name}</h2>
                  <span className="text-gray-400 text-sm">({items.length} items)</span>
                </div>
                {collection.description && (
                  <p className="text-gray-400 mb-4">{collection.description}</p>
                )}
                {items.length === 0 ? (
                  <p className="text-gray-500 text-sm">No items in this collection yet.</p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                    {items.map((item) => (
                      <MediaCard key={item.id} item={item} />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
