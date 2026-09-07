import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { MediaItem, MediaType, MediaStatus, Collection, WatchHistoryEntry } from '@/types/media';
import { generateAutoTags } from '@/lib/tagGenerator';
import { autoCategorize, suggestCategory } from '@/lib/categoryEngine';
import { autoAssignCollections, ensureCollectionsExist } from '@/lib/collectionEngine';
import { detectMasterpiece, shouldAddToMasterpieces } from '@/lib/masterpieceDetector';

interface MediaStore {
  items: MediaItem[];
  collections: Collection[];
  addItem: (item: Omit<MediaItem, 'id' | 'createdAt' | 'updatedAt'>) => void;
  addBulkItems: (items: Omit<MediaItem, 'id' | 'createdAt' | 'updatedAt'>[]) => void;
  updateItem: (id: string, updates: Partial<MediaItem>) => void;
  updateBulkItems: (ids: string[], updates: Partial<MediaItem>) => void;
  deleteItem: (id: string) => void;
  deleteBulkItems: (ids: string[]) => void;
  toggleFavorite: (id: string) => void;
  filterByType: (type: MediaType) => MediaItem[];
  filterByStatus: (status: MediaStatus) => MediaItem[];
  filterByGenre: (genre: string) => MediaItem[];
  filterByTag: (tag: string) => MediaItem[];
  filterByCollection: (collectionId: string) => MediaItem[];
  searchItems: (query: string) => MediaItem[];
  advancedFilter: (filters: {
    type?: MediaType;
    status?: MediaStatus;
    genre?: string;
    tag?: string;
    collection?: string;
    rating?: { min?: number; max?: number };
    year?: { min?: number; max?: number };
  }) => MediaItem[];
  getStatistics: () => {
    totalMovies: number;
    totalAnime: number;
    totalSeries: number;
    totalGames: number;
  };
  addCollection: (collection: Omit<Collection, 'id' | 'createdAt'>) => void;
  updateCollection: (id: string, updates: Partial<Collection>) => void;
  deleteCollection: (id: string) => void;
  addWatchHistory: (itemId: string, entry: Omit<WatchHistoryEntry, 'date'>) => void;
  exportToCSV: () => string;
  importFromCSV: (csvData: string) => void;
  exportToJSON: () => string;
  importFromJSON: (jsonData: string) => void;
  getAllTags: () => string[];
  getRecommendations: (itemId: string, limit?: number) => any[];
  getRecommendationsByType: (type: MediaType, limit?: number) => any[];
  getEnhancedStatistics: () => {
    mostCommonTags: Array<{ tag: string; count: number }>;
    topGenres: Array<{ genre: string; count: number }>;
    favoriteType: string;
    masterpieceCount: number;
    rewatchCount: number;
  };
}

const showcaseItems: MediaItem[] = [
  {
    id: 'showcase-1',
    title: 'Fight Club',
    description: 'An insomniac office worker and a devil-may-care soap maker form an underground fight club that evolves into much more.',
    type: 'movie',
    category: 'Psychological Thriller',
    genres: ['Drama', 'Thriller'],
    poster: 'https://image.tmdb.org/t/p/w500/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg',
    banner: 'https://image.tmdb.org/t/p/original/hZkgoQYus5vegHoetLkCJzb17zJ.jpg',
    releaseYear: 1999,
    status: 'completed',
    personalRating: 9.4,
    personalReview: 'A masterpiece of psychological storytelling that challenges everything you think you know.',
    whyItMattered: 'A story that completely changed how I saw identity and modern life.',
    isFavorite: true,
    runtime: 139,
    tags: ['Psychological', 'Cult Classic', 'Plot Twist', 'Dark', 'Masterpiece'],
    collections: ['Masterpieces', 'Mind-Blowing Stories', 'Movies That Changed My Life'],
    watchHistory: [],
    createdAt: new Date('2020-01-01'),
    updatedAt: new Date('2020-01-01'),
  },
  {
    id: 'showcase-2',
    title: 'Attack on Titan',
    description: 'After his hometown is destroyed and his mother is killed, young Eren Jaeger vows to cleanse the earth of the giant humanoid Titans that have brought humanity to the brink of extinction.',
    type: 'anime',
    category: 'Dark Fantasy',
    genres: ['Action', 'Drama', 'Fantasy'],
    poster: 'https://image.tmdb.org/t/p/w500/tt51E3d0N6B2J2J2J2J2J2J2J2J2J2J.jpg',
    banner: 'https://image.tmdb.org/t/p/original/jp4F2o2i5X8H7e6f5d4c3b2a1.jpg',
    releaseYear: 2013,
    status: 'completed',
    personalRating: 9.8,
    personalReview: 'The greatest anime ever made. A story of freedom, sacrifice, and the human spirit.',
    whyItMattered: 'One of the most ambitious stories I have ever experienced.',
    isFavorite: true,
    tags: ['War', 'Dark Fantasy', 'Mystery', 'Shonen', 'Masterpiece'],
    collections: ['Masterpieces', 'Peak Fiction', 'Anime I Recommend To Everyone'],
    watchHistory: [],
    createdAt: new Date('2019-06-01'),
    updatedAt: new Date('2019-06-01'),
  },
  {
    id: 'showcase-3',
    title: 'Game of Thrones',
    description: 'Nine noble families fight for control over the lands of Westeros, while an ancient enemy returns.',
    type: 'series',
    category: 'Epic Fantasy',
    genres: ['Drama', 'Fantasy', 'Action'],
    poster: 'https://image.tmdb.org/t/p/w500/1XS1oqL89opfnbLl8WnZY1O1uJx.jpg',
    banner: 'https://image.tmdb.org/t/p/original/suopoADq0k8YZr4dQXcU6pToj6s.jpg',
    releaseYear: 2011,
    status: 'completed',
    personalRating: 9.0,
    personalReview: 'An epic journey through politics, power, and destiny. The first 6 seasons are television perfection.',
    whyItMattered: 'A world so rich that it felt real.',
    isFavorite: true,
    tags: ['Fantasy', 'Politics', 'Drama', 'Epic'],
    collections: ['Masterpieces', 'Epic Fantasy', 'Peak Fiction'],
    watchHistory: [],
    createdAt: new Date('2018-04-01'),
    updatedAt: new Date('2018-04-01'),
  },
  {
    id: 'showcase-4',
    title: 'Clash Royale',
    description: 'Enter the Arena! From the creators of Clash of Clans comes a real-time multiplayer game starring your favorite Clash characters.',
    type: 'game',
    category: 'Strategy',
    genres: ['Strategy', 'Card Game'],
    poster: 'https://cdn.cloudflare.steamstatic.com/steam/apps/578080/capsule_616x353.jpg',
    banner: 'https://cdn.cloudflare.steamstatic.com/steam/apps/578080/header.jpg',
    releaseYear: 2016,
    status: 'completed',
    personalRating: 8.2,
    personalReview: 'Addictive competitive strategy that I played for years. Simple to learn, impossible to master.',
    whyItMattered: 'The game I kept coming back to for years.',
    isFavorite: false,
    platform: 'Mobile',
    tags: ['Mobile', 'Strategy', 'Competitive', 'Multiplayer'],
    collections: ['Games I Couldn\'t Stop Playing'],
    watchHistory: [],
    createdAt: new Date('2017-03-01'),
    updatedAt: new Date('2017-03-01'),
  },
];

export const useMediaStore = create<MediaStore>()(
  persist(
    (set, get) => ({
      items: showcaseItems,
      collections: [],
  
  addItem: (item) => {
    // Intelligence Layer: Auto-generate tags
    const autoTags = generateAutoTags(item.title, item.description, item.genres, item.personalRating);
    const enhancedTags = [...new Set([...(item.tags || []), ...autoTags])];

    // Intelligence Layer: Auto-categorize
    const category = suggestCategory(item.title, item.description, item.type);
    const enhancedGenres = item.genres.length > 0 ? item.genres : [category];

    // Intelligence Layer: Auto-assign collections
    const autoCollections = autoAssignCollections(
      item.title,
      item.type,
      enhancedGenres,
      enhancedTags,
      item.personalRating || 0,
      item.releaseYear
    );

    // Intelligence Layer: Masterpiece detection
    const masterpieceResult = detectMasterpiece(
      item.title,
      item.type,
      enhancedGenres,
      enhancedTags,
      item.personalRating || 0,
      item.releaseYear
    );

    const newItem: MediaItem = {
      ...item,
      id: crypto.randomUUID(),
      tags: enhancedTags,
      genres: enhancedGenres,
      category: item.category || category,
      collections: [...new Set([...(item.collections || []), ...autoCollections])],
      watchHistory: item.watchHistory || [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Add watch history entry for masterpiece detection
    if (masterpieceResult.isMasterpiece) {
      newItem.watchHistory.push({
        date: new Date(),
        action: 'started',
        notes: `Detected as masterpiece: ${masterpieceResult.matchedRules.join(', ')}`,
      });
    }

    set((state) => ({ items: [...state.items, newItem] }));
  },
  
  addBulkItems: (items) => {
    const newItems: MediaItem[] = items.map((item) => {
      // Intelligence Layer: Auto-generate tags
      const autoTags = generateAutoTags(item.title, item.description, item.genres, item.personalRating);
      const enhancedTags = [...new Set([...(item.tags || []), ...autoTags])];

      // Intelligence Layer: Auto-categorize
      const category = suggestCategory(item.title, item.description, item.type);
      const enhancedGenres = item.genres.length > 0 ? item.genres : [category];

      // Intelligence Layer: Auto-assign collections
      const autoCollections = autoAssignCollections(
        item.title,
        item.type,
        enhancedGenres,
        enhancedTags,
        item.personalRating || 0,
        item.releaseYear
      );

      // Intelligence Layer: Masterpiece detection
      const masterpieceResult = detectMasterpiece(
        item.title,
        item.type,
        enhancedGenres,
        enhancedTags,
        item.personalRating || 0,
        item.releaseYear
      );

      const newItem: MediaItem = {
        ...item,
        id: crypto.randomUUID(),
        tags: enhancedTags,
        genres: enhancedGenres,
        category: item.category || category,
        collections: [...new Set([...(item.collections || []), ...autoCollections])],
        watchHistory: item.watchHistory || [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Add watch history entry for masterpiece detection
      if (masterpieceResult.isMasterpiece) {
        newItem.watchHistory.push({
          date: new Date(),
          action: 'started',
          notes: `Detected as masterpiece: ${masterpieceResult.matchedRules.join(', ')}`,
        });
      }

      return newItem;
    });
    set((state) => ({ items: [...state.items, ...newItems] }));
  },
  
  updateItem: (id, updates) => {
    set((state) => ({
      items: state.items.map((item) =>
        item.id === id ? { ...item, ...updates, updatedAt: new Date() } : item
      ),
    }));
  },
  
  updateBulkItems: (ids, updates) => {
    set((state) => ({
      items: state.items.map((item) =>
        ids.includes(item.id) ? { ...item, ...updates, updatedAt: new Date() } : item
      ),
    }));
  },
  
  deleteItem: (id) => {
    set((state) => ({
      items: state.items.filter((item) => item.id !== id),
    }));
  },
  
  deleteBulkItems: (ids) => {
    set((state) => ({
      items: state.items.filter((item) => !ids.includes(item.id)),
    }));
  },
  
  toggleFavorite: (id) => {
    set((state) => ({
      items: state.items.map((item) =>
        item.id === id ? { ...item, isFavorite: !item.isFavorite, updatedAt: new Date() } : item
      ),
    }));
  },
  
  filterByType: (type) => {
    return get().items.filter((item) => item.type === type);
  },
  
  filterByStatus: (status) => {
    return get().items.filter((item) => item.status === status);
  },
  
  filterByGenre: (genre) => {
    return get().items.filter((item) => item.genres.includes(genre));
  },
  
  filterByTag: (tag) => {
    return get().items.filter((item) => item.tags.includes(tag));
  },
  
  filterByCollection: (collectionId) => {
    return get().items.filter((item) => item.collections.includes(collectionId));
  },
  
  searchItems: (query) => {
    const lowerQuery = query.toLowerCase();
    return get().items.filter(
      (item) =>
        item.title.toLowerCase().includes(lowerQuery) ||
        item.description.toLowerCase().includes(lowerQuery) ||
        item.genres.some((g) => g.toLowerCase().includes(lowerQuery)) ||
        item.tags.some((t) => t.toLowerCase().includes(lowerQuery))
    );
  },
  
  advancedFilter: (filters) => {
    let items = get().items;
    
    if (filters.type) {
      items = items.filter((item) => item.type === filters.type);
    }
    if (filters.status) {
      items = items.filter((item) => item.status === filters.status);
    }
    if (filters.genre) {
      items = items.filter((item) => item.genres.includes(filters.genre!));
    }
    if (filters.tag) {
      items = items.filter((item) => item.tags.includes(filters.tag!));
    }
    if (filters.collection) {
      items = items.filter((item) => item.collections.includes(filters.collection!));
    }
    if (filters.rating?.min !== undefined) {
      const min = filters.rating.min;
      items = items.filter((item) => (item.personalRating || 0) >= min);
    }
    if (filters.rating?.max !== undefined) {
      const max = filters.rating.max;
      items = items.filter((item) => (item.personalRating || 0) <= max);
    }
    if (filters.year?.min !== undefined) {
      const min = filters.year.min;
      items = items.filter((item) => item.releaseYear >= min);
    }
    if (filters.year?.max !== undefined) {
      const max = filters.year.max;
      items = items.filter((item) => item.releaseYear <= max);
    }
    
    return items;
  },
  
  getStatistics: () => {
    const items = get().items;
    return {
      totalMovies: items.filter((i) => i.type === 'movie').length,
      totalAnime: items.filter((i) => i.type === 'anime').length,
      totalSeries: items.filter((i) => i.type === 'series').length,
      totalGames: items.filter((i) => i.type === 'game').length,
    };
  },
  
  addCollection: (collection) => {
    const newCollection: Collection = {
      ...collection,
      id: crypto.randomUUID(),
      createdAt: new Date(),
    };
    set((state) => ({ collections: [...state.collections, newCollection] }));
  },
  
  updateCollection: (id, updates) => {
    set((state) => ({
      collections: state.collections.map((col) =>
        col.id === id ? { ...col, ...updates } : col
      ),
    }));
  },
  
  deleteCollection: (id) => {
    set((state) => ({
      collections: state.collections.filter((col) => col.id !== id),
      items: state.items.map((item) => ({
        ...item,
        collections: item.collections.filter((c) => c !== id),
      })),
    }));
  },
  
  addWatchHistory: (itemId, entry) => {
    set((state) => ({
      items: state.items.map((item) =>
        item.id === itemId
          ? {
              ...item,
              watchHistory: [
                ...item.watchHistory,
                { ...entry, date: new Date() },
              ],
              updatedAt: new Date(),
            }
          : item
      ),
    }));
  },
  
  exportToCSV: () => {
    const items = get().items;
    const headers = [
      'Title',
      'Type',
      'Category',
      'Genres',
      'Release Year',
      'Status',
      'Personal Rating',
      'Personal Review',
      'Is Favorite',
      'Runtime',
      'Platform',
      'Tags',
      'Collections',
      'Poster',
      'Banner',
      'Description',
      'Created At',
      'Updated At',
    ];
    
    const rows = items.map((item) => [
      `"${item.title.replace(/"/g, '""')}"`,
      item.type,
      item.category,
      `"${item.genres.join(', ')}"`,
      item.releaseYear,
      item.status,
      item.personalRating || '',
      `"${(item.personalReview || '').replace(/"/g, '""')}"`,
      item.isFavorite ? 'Yes' : 'No',
      item.runtime || '',
      item.platform || '',
      `"${item.tags.join(', ')}"`,
      `"${item.collections.join(', ')}"`,
      item.poster || '',
      item.banner || '',
      `"${(item.description || '').replace(/"/g, '""')}"`,
      item.createdAt.toISOString(),
      item.updatedAt.toISOString(),
    ]);
    
    return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
  },
  
  importFromCSV: (csvData) => {
    const lines = csvData.split('\n').filter((line) => line.trim());
    if (lines.length < 2) return;
    
    const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
    const newItems: Omit<MediaItem, 'id' | 'createdAt' | 'updatedAt'>[] = [];
    
    for (let i = 1; i < lines.length; i++) {
      const values = parseCSVLine(lines[i]);
      const item: any = {};
      
      headers.forEach((header, index) => {
        const value = values[index]?.trim() || '';
        
        switch (header) {
          case 'title':
            item.title = value.replace(/^"|"$/g, '').replace(/""/g, '"');
            break;
          case 'type':
            item.type = value as MediaType;
            break;
          case 'category':
            item.category = value;
            break;
          case 'genres':
            item.genres = value.replace(/^"|"$/g, '').split(',').map((g) => g.trim());
            break;
          case 'release year':
            item.releaseYear = parseInt(value) || new Date().getFullYear();
            break;
          case 'status':
            item.status = value as MediaStatus;
            break;
          case 'personal rating':
            item.personalRating = value ? parseFloat(value) : undefined;
            break;
          case 'personal review':
            item.personalReview = value.replace(/^"|"$/g, '').replace(/""/g, '"');
            break;
          case 'is favorite':
            item.isFavorite = value.toLowerCase() === 'yes';
            break;
          case 'runtime':
            item.runtime = value ? parseInt(value) : undefined;
            break;
          case 'platform':
            item.platform = value;
            break;
          case 'tags':
            item.tags = value.replace(/^"|"$/g, '').split(',').map((t) => t.trim()).filter(Boolean);
            break;
          case 'collections':
            item.collections = value.replace(/^"|"$/g, '').split(',').map((c) => c.trim()).filter(Boolean);
            break;
          case 'poster':
            item.poster = value;
            break;
          case 'banner':
            item.banner = value;
            break;
          case 'description':
            item.description = value.replace(/^"|"$/g, '').replace(/""/g, '"');
            break;
        }
      });
      
      if (item.title && item.type) {
        newItems.push(item as Omit<MediaItem, 'id' | 'createdAt' | 'updatedAt'>);
      }
    }
    
    if (newItems.length > 0) {
      get().addBulkItems(newItems);
    }
  },
  
  exportToJSON: () => {
    const data = {
      items: get().items,
      collections: get().collections,
      exportedAt: new Date().toISOString(),
      version: '1.0',
    };
    return JSON.stringify(data, null, 2);
  },
  
  importFromJSON: (jsonData) => {
    try {
      const data = JSON.parse(jsonData);
      
      if (data.items && Array.isArray(data.items)) {
        const newItems: Omit<MediaItem, 'id' | 'createdAt' | 'updatedAt'>[] = data.items.map((item: any) => ({
          ...item,
          tags: item.tags || [],
          collections: item.collections || [],
          watchHistory: item.watchHistory || [],
          createdAt: item.createdAt ? new Date(item.createdAt) : new Date(),
          updatedAt: item.updatedAt ? new Date(item.updatedAt) : new Date(),
        }));
        
        set((state) => ({
          items: [...state.items, ...newItems.map((item) => ({
            ...item,
            id: crypto.randomUUID(),
            createdAt: new Date(),
            updatedAt: new Date(),
          }))],
        }));
      }
      
      if (data.collections && Array.isArray(data.collections)) {
        const newCollections: Collection[] = data.collections.map((col: any) => ({
          ...col,
          id: crypto.randomUUID(),
          createdAt: col.createdAt ? new Date(col.createdAt) : new Date(),
        }));
        
        set((state) => ({
          collections: [...state.collections, ...newCollections],
        }));
      }
    } catch (error) {
      console.error('Failed to import JSON:', error);
      throw new Error('Invalid JSON format');
    }
  },
  
  getAllTags: () => {
    const tags = new Set<string>();
    get().items.forEach((item) => {
      item.tags.forEach((tag) => tags.add(tag));
    });
    return Array.from(tags).sort();
  },

  getRecommendations: (itemId: string, limit = 10) => {
    const { getRecommendations } = require('@/lib/recommendationEngine');
    const items = get().items;
    const targetItem = items.find((i) => i.id === itemId);
    
    if (!targetItem) return [];
    
    return getRecommendations(targetItem, items, limit);
  },

  getRecommendationsByType: (type: MediaType, limit = 10) => {
    const { getRecommendationsByType } = require('@/lib/recommendationEngine');
    const items = get().items;
    
    return getRecommendationsByType(type, items, limit);
  },

  getEnhancedStatistics: () => {
    const items = get().items;
    
    // Most common tags
    const tagCounts: Record<string, number> = {};
    items.forEach((item) => {
      item.tags.forEach((tag) => {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1;
      });
    });
    const mostCommonTags = Object.entries(tagCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([tag, count]) => ({ tag, count }));

    // Top genres
    const genreCounts: Record<string, number> = {};
    items.forEach((item) => {
      item.genres.forEach((genre) => {
        genreCounts[genre] = (genreCounts[genre] || 0) + 1;
      });
    });
    const topGenres = Object.entries(genreCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([genre, count]) => ({ genre, count }));

    // Favorite content type
    const typeCounts: Record<string, number> = {};
    items.forEach((item) => {
      typeCounts[item.type] = (typeCounts[item.type] || 0) + 1;
    });
    const favoriteType = Object.entries(typeCounts)
      .sort(([, a], [, b]) => b - a)[0]?.[0] || 'movie';

    // Masterpiece count
    const masterpieceCount = items.filter((item) => {
      const result = detectMasterpiece(
        item.title,
        item.type,
        item.genres,
        item.tags,
        item.personalRating || 0,
        item.releaseYear
      );
      return result.isMasterpiece;
    }).length;

    // Rewatch count (simulated - would need actual watch history data)
    const rewatchCount = items.filter((item) => item.watchHistory.length > 1).length;

    return {
      mostCommonTags,
      topGenres,
      favoriteType,
      masterpieceCount,
      rewatchCount,
    };
  },
}),
{
  name: 'media-storage',
}
));

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  
  result.push(current);
  return result;
}
