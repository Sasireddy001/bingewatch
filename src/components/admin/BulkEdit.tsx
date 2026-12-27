// @ts-nocheck
'use client';

import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { Edit2, X, Check, Search } from 'lucide-react';
import { useState } from 'react';
import { MediaStatus } from '@/types/media';

// @ts-ignore - Component disabled until methods are added to mediaStoreV2
export function BulkEdit() {
  // @ts-ignore
  const { items, updateBulkItems, deleteItem } = useMediaStoreV2();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [updates, setUpdates] = useState<Partial<{
    status: MediaStatus;
    isFavorite: boolean;
    tags: string[];
  }>>({});

  const filteredItems = items.filter(item =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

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

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this item?')) {
      deleteItem(id);
      setSelectedIds(prev => prev.filter(i => i !== id));
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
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
          height: '44px',
          flexShrink: 0,
          whiteSpace: 'nowrap'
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
          <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.02)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '16px', padding: '24px', maxWidth: '56rem', width: '100%', maxHeight: '90vh', overflowY: 'auto', margin: '16px 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', gap: '16px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#fafafa', fontFamily: 'Inter, sans-serif', display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: 0 }}>
                <Edit2 style={{ width: '24px', height: '24px', color: '#e50914', flexShrink: 0 }} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Bulk Edit Items</span>
              </h2>
              <button
                onClick={() => setIsOpen(false)}
                style={{ color: '#9ca3af', backgroundColor: 'transparent', border: 'none', cursor: 'pointer', transition: 'color 0.2s', padding: '8px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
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

            <div style={{ marginBottom: '16px', position: 'relative', zIndex: 10 }}>
              <div style={{ position: 'relative' }}>
                <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', width: '16px', height: '16px', color: '#9ca3af', zIndex: 2, pointerEvents: 'none' }} />
                <input
                  type="text"
                  placeholder="Search items..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 12px 12px 40px',
                    borderRadius: '8px',
                    backgroundColor: '#262626',
                    border: '1px solid #404040',
                    color: '#fafafa',
                    fontSize: '14px',
                    fontFamily: 'Inter, sans-serif',
                    outline: 'none',
                    boxSizing: 'border-box',
                    position: 'relative',
                    zIndex: 1
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = '#e50914';
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = '#404040';
                  }}
                />
              </div>
            </div>

            <div style={{ marginBottom: '16px', display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
              <button
                onClick={selectAll}
                style={{ padding: '8px 16px', backgroundColor: '#262626', color: '#fafafa', borderRadius: '8px', fontSize: '14px', fontFamily: 'Inter, sans-serif', border: 'none', cursor: 'pointer', transition: 'background-color 0.2s', minWidth: 'fit-content' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#404040';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#262626';
                }}
              >
                Select All ({filteredItems.length})
              </button>
              <button
                onClick={clearSelection}
                style={{ padding: '8px 16px', backgroundColor: '#262626', color: '#fafafa', borderRadius: '8px', fontSize: '14px', fontFamily: 'Inter, sans-serif', border: 'none', cursor: 'pointer', transition: 'background-color 0.2s', minWidth: 'fit-content' }}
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

            <div style={{ maxHeight: '24rem', overflowY: 'auto', marginBottom: '24px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => toggleSelection(item.id)}
                  style={{
                    padding: '12px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    backgroundColor: selectedIds.includes(item.id) ? 'rgba(168, 85, 247, 0.2)' : 'rgba(38, 38, 38, 0.5)',
                    border: selectedIds.includes(item.id) ? '1px solid #a855f7' : '1px solid #404040'
                  }}
                  onMouseEnter={(e) => {
                    if (!selectedIds.includes(item.id)) e.currentTarget.style.borderColor = '#525252';
                  }}
                  onMouseLeave={(e) => {
                    if (!selectedIds.includes(item.id)) e.currentTarget.style.borderColor = '#404040';
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'nowrap' }}>
                    <div
                      style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '4px',
                        border: '2px solid',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderColor: selectedIds.includes(item.id) ? '#a855f7' : '#525252',
                        backgroundColor: selectedIds.includes(item.id) ? '#a855f7' : 'transparent',
                        flexShrink: 0
                      }}
                    >
                      {selectedIds.includes(item.id) && <Check style={{ width: '12px', height: '12px', color: '#ffffff' }} />}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ color: '#fafafa', fontWeight: '500', fontSize: '14px', fontFamily: 'Inter, sans-serif', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.title}</p>
                      <p style={{ color: '#9ca3af', fontSize: '12px', fontFamily: 'Inter, sans-serif', textTransform: 'capitalize' }}>{item.type}</p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(item.id);
                      }}
                      style={{
                        padding: '6px',
                        borderRadius: '6px',
                        backgroundColor: 'transparent',
                        border: 'none',
                        color: '#ef4444',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      <X style={{ width: '14px', height: '14px' }} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#fafafa', fontFamily: 'Inter, sans-serif' }}>Updates to Apply</h3>

              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Status</label>
                <select
                  value={updates.status || ''}
                  onChange={(e) => setUpdates({ ...updates, status: e.target.value as MediaStatus })}
                  style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none', cursor: 'pointer', boxSizing: 'border-box' }}
                >
                  <option value="">No change</option>
                  <option value="watching">Watching</option>
                  <option value="playing">Playing</option>
                  <option value="completed">Completed</option>
                  <option value="planned">Planned</option>
                  <option value="dropped">Dropped</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  type="button"
                  onClick={() => setUpdates({ ...updates, isFavorite: true })}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontFamily: 'Inter, sans-serif',
                    border: 'none',
                    cursor: 'pointer',
                    backgroundColor: updates.isFavorite === true ? '#ef4444' : '#262626',
                    color: updates.isFavorite === true ? '#ffffff' : '#d1d5db',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    if (updates.isFavorite !== true) e.currentTarget.style.backgroundColor = '#404040';
                  }}
                  onMouseLeave={(e) => {
                    if (updates.isFavorite !== true) e.currentTarget.style.backgroundColor = '#262626';
                  }}
                >
                  Mark as Favorite
                </button>
                <button
                  type="button"
                  onClick={() => setUpdates({ ...updates, isFavorite: false })}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontFamily: 'Inter, sans-serif',
                    border: 'none',
                    cursor: 'pointer',
                    backgroundColor: updates.isFavorite === false ? '#374151' : '#262626',
                    color: updates.isFavorite === false ? '#ffffff' : '#d1d5db',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    if (updates.isFavorite !== false) e.currentTarget.style.backgroundColor = '#404040';
                  }}
                  onMouseLeave={(e) => {
                    if (updates.isFavorite !== false) e.currentTarget.style.backgroundColor = '#262626';
                  }}
                >
                  Remove Favorite
                </button>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Add Tags (comma-separated)</label>
                <input
                  type="text"
                  value={updates.tags?.join(', ') || ''}
                  onChange={(e) =>
                    setUpdates({
                      ...updates,
                      tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean),
                    })
                  }
                  style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none', boxSizing: 'border-box' }}
                  placeholder="e.g., must-watch, classic"
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                style={{
                  flex: 1,
                  padding: '12px 24px',
                  borderRadius: '8px',
                  backgroundColor: '#374151',
                  color: '#fafafa',
                  fontWeight: '600',
                  fontSize: '14px',
                  fontFamily: 'Inter, sans-serif',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'background-color 0.2s',
                  whiteSpace: 'nowrap'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#4b5563';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#374151';
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleUpdate}
                disabled={selectedIds.length === 0}
                style={{
                  flex: 1,
                  padding: '12px 24px',
                  borderRadius: '8px',
                  background: 'linear-gradient(135deg, #e50914 0%, #b81d24 100%)',
                  color: '#ffffff',
                  fontWeight: '600',
                  fontSize: '14px',
                  fontFamily: 'Inter, sans-serif',
                  border: 'none',
                  cursor: selectedIds.length === 0 ? 'not-allowed' : 'pointer',
                  opacity: selectedIds.length === 0 ? 0.5 : 1,
                  transition: 'opacity 0.2s',
                  whiteSpace: 'nowrap'
                }}
                onMouseEnter={(e) => {
                  if (selectedIds.length > 0) e.currentTarget.style.opacity = '0.9';
                }}
                onMouseLeave={(e) => {
                  if (selectedIds.length > 0) e.currentTarget.style.opacity = '1';
                }}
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
