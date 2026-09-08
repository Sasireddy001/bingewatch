'use client';

import { useMediaStore } from '@/store/mediaStore';
import { Plus, X } from 'lucide-react';
import { useState } from 'react';
import { MediaType, MediaStatus } from '@/types/media';

export function BulkAdd() {
  const { addBulkItems } = useMediaStore();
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

  const handleSubmit = (e: React.FormEvent) => {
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

    addBulkItems(itemsToAdd);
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
    alert(`Successfully added ${validItems.length} items!`);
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

            <form onSubmit={handleSubmit} className="space-y-6">
              {items.map((item, index) => (
                <div key={index} className="glass-card rounded-xl p-4 relative">
                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    className="absolute top-2 right-2 text-gray-400 hover:text-red-400"
                  >
                    <X className="w-5 h-5" />
                  </button>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Title</label>
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) => updateItem(index, 'title', e.target.value)}
                        required
                        className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                        placeholder="Enter title..."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Type</label>
                      <select
                        value={item.type}
                        onChange={(e) => {
                          updateItem(index, 'type', e.target.value);
                          updateItem(index, 'category', '');
                          updateItem(index, 'genres', []);
                        }}
                        className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                      >
                        <option value="movie">Movie</option>
                        <option value="anime">Anime</option>
                        <option value="series">Series</option>
                        <option value="game">Game</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Category</label>
                      <select
                        value={item.category}
                        onChange={(e) => updateItem(index, 'category', e.target.value)}
                        className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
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
                      <label className="block text-sm font-medium text-gray-300 mb-2">Release Year</label>
                      <input
                        type="number"
                        value={item.releaseYear}
                        onChange={(e) => updateItem(index, 'releaseYear', parseInt(e.target.value))}
                        className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Status</label>
                      <select
                        value={item.status}
                        onChange={(e) => updateItem(index, 'status', e.target.value)}
                        className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                      >
                        <option value="watching">Watching</option>
                        <option value="playing">Playing</option>
                        <option value="completed">Completed</option>
                        <option value="planned">Planned</option>
                        <option value="dropped">Dropped</option>
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-300 mb-2">Genres</label>
                      <div className="flex flex-wrap gap-2">
                        {categories[item.type].map((genre) => (
                          <button
                            key={genre}
                            type="button"
                            onClick={() => toggleGenre(index, genre)}
                            className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
                              item.genres.includes(genre)
                                ? 'bg-purple-500 text-white'
                                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                            }`}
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
                className="w-full py-3 border-2 border-dashed border-gray-700 rounded-lg text-gray-400 hover:border-purple-500 hover:text-purple-400 transition-colors"
              >
                <Plus className="w-5 h-5 mx-auto mb-1" />
                Add Another Item
              </button>

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="flex-1 px-6 py-3 rounded-lg bg-gray-700 text-white font-medium hover:bg-gray-600 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium hover:opacity-90 transition-opacity"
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
