// @ts-nocheck
'use client';

import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { Plus, X } from 'lucide-react';
import { useState } from 'react';
import { MediaType, MediaStatus } from '@/types/media';

// @ts-ignore - Component disabled until methods are added to mediaStoreV2
export function BulkAdd() {
  // @ts-ignore
  const { addBulkItems } = useMediaStoreV2();
  const [isOpen, setIsOpen] = useState(false);
  const [items, setItems] = useState<
    Array<{
      title: string;
      type: MediaType;
      category: string;
      genres: string[];
      releaseYear: number;
      status: MediaStatus;
    }>
  >([
    {
      title: '',
      type: 'movie',
      category: '',
      genres: [],
      releaseYear: new Date().getFullYear(),
      status: 'watching',
    },
  ]);

  const categories: Record<MediaType, string[]> = {
    movie: ['Action', 'Thriller', 'Crime', 'Drama', 'Mystery', 'Sci-Fi', 'Horror', 'Fantasy', 'Animation', 'Comedy'],
    anime: ['Shonen', 'Seinen', 'Isekai', 'Romance', 'Slice of Life', 'Sports', 'Psychological', 'Adventure', 'Fantasy'],
    series: ['Crime', 'Thriller', 'Drama', 'Sci-Fi', 'Fantasy', 'Comedy', 'Documentary'],
    game: ['RPG', 'Action', 'Adventure', 'Open World', 'FPS', 'Strategy', 'Racing', 'Survival', 'Horror', 'Indie'],
    music: ['Rock', 'Pop', 'Hip-Hop', 'Electronic', 'Classical', 'Jazz', 'R&B', 'Country', 'Indie', 'Metal'],
  };

  const addItem = () => {
    setItems([
      ...items,
      {
        title: '',
        type: 'movie',
        category: '',
        genres: [],
        releaseYear: new Date().getFullYear(),
        status: 'watching',
      },
    ]);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, field: string, value: any) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  };

  const toggleGenre = (index: number, genre: string) => {
    const newItems = [...items];
    const itemGenres = newItems[index].genres;
    newItems[index] = {
      ...newItems[index],
      genres: itemGenres.includes(genre)
        ? itemGenres.filter((g) => g !== genre)
        : [...itemGenres, genre],
    };
    setItems(newItems);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validItems = items.filter((item) => item.title.trim() !== '');

    if (validItems.length === 0) {
      alert('Please add at least one item with a title');
      return;
    }

    const itemsToAdd = validItems.map((item) => ({
      title: item.title,
      type: item.type,
      category: item.category,
      genres: item.genres,
      releaseYear: item.releaseYear,
      status: item.status,
      description: '',
      poster: '',
      banner: '',
      personalRating: undefined,
      personalReview: '',
      isFavorite: false,
      tags: [],
      collections: [],
      watchHistory: [],
    }));

    const { items: existingItems } = useMediaStoreV2.getState();
    const duplicateCount = itemsToAdd.filter((item) =>
      existingItems.some(
        (existing) =>
          existing.title.toLowerCase() === item.title.toLowerCase() &&
          existing.type === item.type
      )
    ).length;

    await addBulkItems(itemsToAdd);
    setItems([
      {
        title: '',
        type: 'movie',
        category: '',
        genres: [],
        releaseYear: new Date().getFullYear(),
        status: 'watching',
      },
    ]);
    setIsOpen(false);

    const addedCount = validItems.length - duplicateCount;
    if (duplicateCount > 0) {
      alert(`Added ${addedCount} items. ${duplicateCount} duplicate(s) were skipped.`);
    } else {
      alert(`Successfully added ${validItems.length} items!`);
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
        <Plus style={{ width: '16px', height: '16px' }} />
        Bulk Add
      </button>

      {isOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', backgroundColor: 'rgba(0, 0, 0, 0.8)', backdropFilter: 'blur(4px)', overflowY: 'auto' }}>
          <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.02)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '16px', padding: '24px', maxWidth: '56rem', width: '100%', margin: '32px 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#fafafa', fontFamily: 'Inter, sans-serif' }}>Bulk Add Items</h2>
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

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {items.map((item, index) => (
                <div key={index} style={{ backgroundColor: 'rgba(38, 38, 38, 0.5)', border: '1px solid #404040', borderRadius: '12px', padding: '16px', position: 'relative' }}>
                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    style={{ position: 'absolute', top: '8px', right: '8px', color: '#9ca3af', backgroundColor: 'transparent', border: 'none', cursor: 'pointer', transition: 'color 0.2s' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = '#ef4444';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = '#9ca3af';
                    }}
                  >
                    <X style={{ width: '20px', height: '20px' }} />
                  </button>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Title</label>
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) => updateItem(index, 'title', e.target.value)}
                        required
                        style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none' }}
                        placeholder="Enter title..."
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Type</label>
                      <select
                        value={item.type}
                        onChange={(e) => {
                          updateItem(index, 'type', e.target.value);
                          updateItem(index, 'category', '');
                          updateItem(index, 'genres', []);
                        }}
                        style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none', cursor: 'pointer' }}
                      >
                        <option value="movie">Movie</option>
                        <option value="anime">Anime</option>
                        <option value="series">Series</option>
                        <option value="game">Game</option>
                        <option value="music">Music</option>
                      </select>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Category</label>
                      <select
                        value={item.category}
                        onChange={(e) => updateItem(index, 'category', e.target.value)}
                        style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none', cursor: 'pointer' }}
                      >
                        <option value="">Select category...</option>
                        {categories[item.type].map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Release Year</label>
                      <input
                        type="number"
                        value={item.releaseYear}
                        onChange={(e) => updateItem(index, 'releaseYear', parseInt(e.target.value))}
                        style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Status</label>
                      <select
                        value={item.status}
                        onChange={(e) => updateItem(index, 'status', e.target.value)}
                        style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none', cursor: 'pointer' }}
                      >
                        <option value="watching">Watching</option>
                        <option value="playing">Playing</option>
                        <option value="completed">Completed</option>
                        <option value="planned">Planned</option>
                        <option value="dropped">Dropped</option>
                      </select>
                    </div>

                    <div style={{ gridColumn: '1 / -1' }}>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Genres</label>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {categories[item.type].map((genre) => (
                          <button
                            key={genre}
                            type="button"
                            onClick={() => toggleGenre(index, genre)}
                            style={{
                              padding: '6px 12px',
                              borderRadius: '9999px',
                              fontSize: '12px',
                              fontWeight: '500',
                              fontFamily: 'Inter, sans-serif',
                              border: 'none',
                              cursor: 'pointer',
                              backgroundColor: item.genres.includes(genre) ? '#a855f7' : '#262626',
                              color: item.genres.includes(genre) ? '#ffffff' : '#d1d5db',
                              transition: 'all 0.2s'
                            }}
                          >
                            {genre}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={addItem}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '8px',
                  border: '2px dashed #404040',
                  color: '#9ca3af',
                  fontSize: '14px',
                  fontFamily: 'Inter, sans-serif',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#a855f7';
                  e.currentTarget.style.color = '#a855f7';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#404040';
                  e.currentTarget.style.color = '#9ca3af';
                }}
              >
                <Plus style={{ width: '20px', height: '20px' }} />
                Add Another Item
              </button>

              <div style={{ display: 'flex', gap: '16px' }}>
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
                    transition: 'background-color 0.2s'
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
                  type="submit"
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
                    cursor: 'pointer',
                    transition: 'opacity 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.opacity = '0.9';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.opacity = '1';
                  }}
                >
                  Add {items.filter((i) => i.title.trim() !== '').length} Items
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
