'use client';

import { useMediaStore } from '@/store/mediaStore';
import { Edit2, X, Check } from 'lucide-react';
import { useState } from 'react';
import { MediaStatus } from '@/types/media';

export function BulkEdit() {
  const { items, updateBulkItems } = useMediaStore();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [updates, setUpdates] = useState<Partial<{
    status: MediaStatus;
    isFavorite: boolean;
    tags: string[];
  }>>({});

  const toggleSelection = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const selectAll = () => {
    setSelectedIds(items.map((item) => item.id));
  };

  const clearSelection = () => {
    setSelectedIds([]);
  };

  const handleUpdate = () => {
    if (selectedIds.length === 0) {
      alert('Please select at least one item');
      return;
    }

    updateBulkItems(selectedIds, updates);
    setSelectedIds([]);
    setUpdates({});
    setIsOpen(false);
    alert(`Updated ${selectedIds.length} items successfully!`);
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          backgroundColor: '#171717',
          color: '#fafafa',
          padding: '12px 24px',
          borderRadius: '9999px',
          fontSize: '14px',
          fontWeight: '500',
          fontFamily: 'Inter, sans-serif',
          border: '1px solid #262626',
          cursor: 'pointer',
          transition: 'all 0.2s',
          height: '44px'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#262626';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = '#171717';
        }}
      >
        <Edit2 style={{ width: '16px', height: '16px' }} />
        Bulk Edit
      </button>

      {isOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', backgroundColor: 'rgba(0, 0, 0, 0.8)', backdropFilter: 'blur(4px)', overflowY: 'auto' }}>
          <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.02)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '16px', padding: '24px', maxWidth: '56rem', width: '100%', margin: '32px 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#fafafa', fontFamily: 'Inter, sans-serif' }}>Bulk Edit Items</h2>
              <button
                onClick={() => setIsOpen(false)}
                style={{ color: '#9ca3af', backgroundColor: 'transparent', border: 'none', cursor: 'pointer', transition: 'color 0.2s' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#fafafa';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = '#9ca3af';
                }}
              >
                <X style={{ width: '24px', height: '24px' }} />
              </button>
            </div>

            <div style={{ marginBottom: '16px', display: 'flex', gap: '8px' }}>
              <button
                onClick={selectAll}
                style={{ padding: '8px 16px', backgroundColor: '#262626', color: '#fafafa', borderRadius: '8px', fontSize: '14px', fontFamily: 'Inter, sans-serif', border: 'none', cursor: 'pointer', transition: 'background-color 0.2s' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#404040';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#262626';
                }}
              >
                Select All ({items.length})
              </button>
              <button
                onClick={clearSelection}
                style={{ padding: '8px 16px', backgroundColor: '#262626', color: '#fafafa', borderRadius: '8px', fontSize: '14px', fontFamily: 'Inter, sans-serif', border: 'none', cursor: 'pointer', transition: 'background-color 0.2s' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#404040';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#262626';
                }}
              >
                Clear Selection
              </button>
              <span style={{ marginLeft: 'auto', color: '#9ca3af', fontSize: '14px', alignSelf: 'center', fontFamily: 'Inter, sans-serif' }}>
                {selectedIds.length} selected
              </span>
            </div>

            <div className="max-h-96 overflow-y-auto mb-6 space-y-2">
              {items.map((item) => (
                <div
                  key={item.id}
                  onClick={() => toggleSelection(item.id)}
                  className={`p-3 rounded-lg cursor-pointer transition-all ${
                    selectedIds.includes(item.id)
                      ? 'bg-purple-500/20 border border-purple-500'
                      : 'bg-gray-800/50 border border-gray-700 hover:border-gray-600'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                        selectedIds.includes(item.id)
                          ? 'bg-purple-500 border-purple-500'
                          : 'border-gray-600'
                      }`}
                    >
                      {selectedIds.includes(item.id) && <Check className="w-3 h-3 text-white" />}
                    </div>
                    <div className="flex-1">
                      <p className="text-white font-medium">{item.title}</p>
                      <p className="text-gray-400 text-sm capitalize">{item.type}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4 mb-6">
              <h3 className="text-lg font-bold text-white">Updates to Apply</h3>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Status</label>
                <select
                  value={updates.status || ''}
                  onChange={(e) => setUpdates({ ...updates, status: e.target.value as MediaStatus })}
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="">No change</option>
                  <option value="watching">Watching</option>
                  <option value="playing">Playing</option>
                  <option value="completed">Completed</option>
                  <option value="planned">Planned</option>
                  <option value="dropped">Dropped</option>
                </select>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setUpdates({ ...updates, isFavorite: true })}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    updates.isFavorite === true
                      ? 'bg-red-500 text-white'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  Mark as Favorite
                </button>
                <button
                  type="button"
                  onClick={() => setUpdates({ ...updates, isFavorite: false })}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    updates.isFavorite === false
                      ? 'bg-gray-700 text-white'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  Remove Favorite
                </button>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Add Tags (comma-separated)</label>
                <input
                  type="text"
                  value={updates.tags?.join(', ') || ''}
                  onChange={(e) =>
                    setUpdates({
                      ...updates,
                      tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean),
                    })
                  }
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="e.g., must-watch, classic"
                />
              </div>
            </div>

            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="flex-1 px-6 py-3 rounded-lg bg-gray-700 text-white font-medium hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdate}
                disabled={selectedIds.length === 0}
                className="flex-1 px-6 py-3 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Update {selectedIds.length} Items
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
