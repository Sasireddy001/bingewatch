'use client';

import { useState, useMemo } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { MediaItem, MediaType, MediaStatus } from '@/types/media';
import {
  Search,
  Filter,
  ArrowUpDown,
  Edit,
  Trash2,
  Eye,
  MoreHorizontal,
  ChevronDown,
  X,
} from 'lucide-react';
import Link from 'next/link';

export default function MediaLibrary() {
  const { items, deleteItem, isLoading, error } = useMediaStoreV2();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<MediaType | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<MediaStatus | 'all'>('all');
  const [filterFavorite, setFilterFavorite] = useState<boolean | 'all'>('all');
  const [sortBy, setSortBy] = useState<'recent' | 'title' | 'year' | 'rating'>('recent');
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());

  // Filter and sort items
  const filteredItems = useMemo(() => {
    let filtered = [...items];

    // Search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(item =>
        item.title.toLowerCase().includes(query) ||
        (item.description && item.description.toLowerCase().includes(query)) ||
        (item.category && item.category.toLowerCase().includes(query))
      );
    }

    // Type filter
    if (filterType !== 'all') {
      filtered = filtered.filter(item => item.type === filterType);
    }

    // Status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter(item => item.status === filterStatus);
    }

    // Favorite filter
    if (filterFavorite === true) {
      filtered = filtered.filter(item => item.isFavorite);
    } else if (filterFavorite === false) {
      filtered = filtered.filter(item => !item.isFavorite);
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'recent':
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
        case 'title':
          return a.title.localeCompare(b.title);
        case 'year':
          return b.releaseYear - a.releaseYear;
        case 'rating':
          return (b.personalRating || 0) - (a.personalRating || 0);
        default:
          return 0;
      }
    });

    return filtered;
  }, [items, searchQuery, filterType, filterStatus, filterFavorite, sortBy]);

  const toggleSelect = (id: string) => {
    setSelectedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const selectAll = () => {
    setSelectedItems(new Set(filteredItems.map(item => item.id)));
  };

  const clearSelection = () => {
    setSelectedItems(new Set());
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this item?')) {
      try {
        await deleteItem(id);
      } catch (error) {
        alert('Failed to delete item');
      }
    }
  };

  const handleBulkDelete = async () => {
    if (selectedItems.size === 0) return;
    
    if (confirm(`Are you sure you want to delete ${selectedItems.size} items?`)) {
      for (const id of selectedItems) {
        await handleDelete(id);
      }
      clearSelection();
    }
  };

  if (isLoading) {
    return <div style={{ padding: '24px', color: '#9ca3af' }}>Loading...</div>;
  }

  if (error) {
    return <div style={{ padding: '24px', color: '#ef4444' }}>Error: {error}</div>;
  }

  return (
    <div style={{ padding: '24px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{
          fontSize: 'clamp(24px, 4vw, 32px)',
          fontWeight: 'bold',
          color: '#ffffff',
          margin: '0 0 8px 0',
        }}>
          Media Library
        </h1>
        <p style={{ color: '#9ca3af', margin: 0 }}>
          {filteredItems.length} items
        </p>
      </div>

      {/* Filters */}
      <div style={{
        backgroundColor: '#171717',
        border: '1px solid #262626',
        borderRadius: '12px',
        padding: '16px',
        marginBottom: '24px',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '12px',
        alignItems: 'center',
      }}>
        {/* Search */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          backgroundColor: '#0f172a',
          padding: '8px 12px',
          borderRadius: '8px',
          border: '1px solid #1e293b',
          flex: 1,
          minWidth: '200px',
        }}>
          <Search style={{ width: '16px', height: '16px', color: '#9ca3af' }} />
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              backgroundColor: 'transparent',
              border: 'none',
              color: '#ffffff',
              fontSize: '14px',
              outline: 'none',
              flex: 1,
            }}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              style={{
                backgroundColor: 'transparent',
                border: 'none',
                color: '#9ca3af',
                cursor: 'pointer',
                padding: '4px',
              }}
            >
              <X style={{ width: '16px', height: '16px' }} />
            </button>
          )}
        </div>

        {/* Type Filter */}
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value as MediaType | 'all')}
          style={{
            backgroundColor: '#262626',
            border: '1px solid #333333',
            color: '#ffffff',
            padding: '8px 12px',
            borderRadius: '8px',
            fontSize: '14px',
            outline: 'none',
            cursor: 'pointer',
          }}
        >
          <option value="all">All Types</option>
          <option value="movie">Movies</option>
          <option value="anime">Anime</option>
          <option value="series">Series</option>
          <option value="game">Games</option>
          <option value="music">Music</option>
        </select>

        {/* Status Filter */}
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as MediaStatus | 'all')}
          style={{
            backgroundColor: '#262626',
            border: '1px solid #333333',
            color: '#ffffff',
            padding: '8px 12px',
            borderRadius: '8px',
            fontSize: '14px',
            outline: 'none',
            cursor: 'pointer',
          }}
        >
          <option value="all">All Status</option>
          <option value="watching">Watching</option>
          <option value="playing">Playing</option>
          <option value="completed">Completed</option>
          <option value="planned">Planned</option>
          <option value="dropped">Dropped</option>
        </select>

        {/* Favorite Filter */}
        <select
          value={filterFavorite === 'all' ? 'all' : filterFavorite ? 'true' : 'false'}
          onChange={(e) => setFilterFavorite(e.target.value === 'all' ? 'all' : e.target.value === 'true')}
          style={{
            backgroundColor: '#262626',
            border: '1px solid #333333',
            color: '#ffffff',
            padding: '8px 12px',
            borderRadius: '8px',
            fontSize: '14px',
            outline: 'none',
            cursor: 'pointer',
          }}
        >
          <option value="all">All Items</option>
          <option value="true">Favorites Only</option>
          <option value="false">Non-Favorites</option>
        </select>

        {/* Sort */}
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
          style={{
            backgroundColor: '#262626',
            border: '1px solid #333333',
            color: '#ffffff',
            padding: '8px 12px',
            borderRadius: '8px',
            fontSize: '14px',
            outline: 'none',
            cursor: 'pointer',
          }}
        >
          <option value="recent">Recently Added</option>
          <option value="title">Title</option>
          <option value="year">Release Year</option>
          <option value="rating">Rating</option>
        </select>

        {/* Bulk Actions */}
        {selectedItems.size > 0 && (
          <button
            onClick={handleBulkDelete}
            style={{
              backgroundColor: '#ef4444',
              color: '#ffffff',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
            }}
          >
            Delete {selectedItems.size} Items
          </button>
        )}

        <button
          onClick={selectedItems.size > 0 ? clearSelection : selectAll}
          style={{
            backgroundColor: '#1e293b',
            color: '#ffffff',
            border: '1px solid #334155',
            padding: '8px 16px',
            borderRadius: '8px',
            fontSize: '14px',
            cursor: 'pointer',
          }}
        >
          {selectedItems.size > 0 ? 'Clear Selection' : 'Select All'}
        </button>
      </div>

      {/* Items Grid */}
      {filteredItems.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '64px 24px',
          color: '#9ca3af',
        }}>
          No items found. Adjust your filters or add new items.
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '16px',
        }}>
          {filteredItems.map((item) => (
            <div
              key={item.id}
              style={{
                backgroundColor: '#1a1a2e',
                border: selectedItems.has(item.id) ? '2px solid #10b981' : '1px solid #1e293b',
                borderRadius: '12px',
                overflow: 'hidden',
                transition: 'all 0.2s',
                cursor: 'pointer',
              }}
              onClick={() => toggleSelect(item.id)}
            >
              {/* Checkbox */}
              <div
                style={{
                  position: 'absolute',
                  top: '12px',
                  left: '12px',
                  width: '20px',
                  height: '20px',
                  backgroundColor: selectedItems.has(item.id) ? '#10b981' : '#1e293b',
                  borderRadius: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: selectedItems.has(item.id) ? '2px solid #10b981' : '2px solid #334155',
                }}
              >
                {selectedItems.has(item.id) && (
                  <span style={{ color: '#ffffff', fontSize: '12px' }}>✓</span>
                )}
              </div>

              {/* Poster */}
              {item.poster && (
                <img
                  src={item.poster}
                  alt={item.title}
                  style={{
                    width: '100%',
                    height: '200px',
                    objectFit: 'cover',
                  }}
                />
              )}

              {/* Content */}
              <div style={{ padding: '16px' }}>
                <div style={{
                  fontSize: '16px',
                  fontWeight: '600',
                  color: '#ffffff',
                  marginBottom: '8px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}>
                  {item.title}
                </div>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '8px',
                  fontSize: '14px',
                  color: '#9ca3af',
                }}>
                  <span style={{
                    backgroundColor: '#262626',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    textTransform: 'capitalize',
                  }}>
                    {item.type}
                  </span>
                  <span>•</span>
                  <span>{item.releaseYear}</span>
                </div>
                {item.personalRating && (
                  <div style={{
                    fontSize: '14px',
                    color: '#10b981',
                    fontWeight: '600',
                    marginBottom: '8px',
                  }}>
                    Rating: {item.personalRating}/10
                  </div>
                )}
                <div style={{
                  display: 'flex',
                  gap: '8px',
                  marginTop: '12px',
                }}>
                  <Link
                    href={`/admin/edit/${item.id}`}
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      flex: 1,
                      backgroundColor: '#262626',
                      border: '1px solid #333333',
                      color: '#ffffff',
                      padding: '8px',
                      borderRadius: '6px',
                      textAlign: 'center',
                      textDecoration: 'none',
                      fontSize: '13px',
                      cursor: 'pointer',
                    }}
                  >
                    Edit
                  </Link>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(item.id);
                    }}
                    style={{
                      backgroundColor: '#1e293b',
                      border: '1px solid #334155',
                      color: '#ef4444',
                      padding: '8px',
                      borderRadius: '6px',
                      cursor: 'pointer',
                    }}
                  >
                    <Trash2 style={{ width: '14px', height: '14px' }} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
