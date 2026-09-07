import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { validateMediaArtwork } from '@/lib/artworkValidation';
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
  // PRIMARY SHOWCASE - S-Tier Masterpieces (Hero rotation)
  {
    id: 'showcase-1',
    title: 'Interstellar',
    description: 'A team of explorers travel through a wormhole in space in an attempt to ensure humanity\'s survival.',
    type: 'movie',
    category: 'Sci-Fi',
    genres: ['Sci-Fi', 'Drama', 'Adventure'],
    poster: 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
    banner: 'https://image.tmdb.org/t/p/original/xJHokMbljvjADYdit5fK5VQsXEG.jpg',
    releaseYear: 2014,
    status: 'completed',
    personalRating: 9.8,
    personalReview: 'Christopher Nolan\'s masterpiece about love transcending dimensions.',
    whyItMattered: 'A story that redefined what cinema could achieve.',
    isFavorite: true,
    runtime: 169,
    tags: ['Sci-Fi', 'Space', 'Time', 'Love', 'Masterpiece'],
    collections: ['Masterpieces', 'Mind-Blowing Stories', 'Movies That Changed My Life'],
    watchHistory: [],
    createdAt: new Date('2014-11-07'),
    updatedAt: new Date('2014-11-07'),
  },
  {
    id: 'showcase-2',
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
    id: 'showcase-3',
    title: 'Attack on Titan',
    description: 'After his hometown is destroyed and his mother is killed, young Eren Jaeger vows to cleanse the earth of the giant humanoid Titans that have brought humanity to the brink of extinction.',
    type: 'anime',
    category: 'Dark Fantasy',
    genres: ['Action', 'Drama', 'Fantasy'],
    poster: 'https://image.tmdb.org/t/p/w500/uDgy6hyPd82kOHh6I95FLtLnj6p.jpg',
    banner: 'https://image.tmdb.org/t/p/original/sv1xJUazXeYqALzczSZ3O6nkH75.jpg',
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
    id: 'showcase-4',
    title: 'Breaking Bad',
    description: 'A high school chemistry teacher diagnosed with inoperable lung cancer turns to manufacturing and selling methamphetamine.',
    type: 'series',
    category: 'Crime Drama',
    genres: ['Crime', 'Drama', 'Thriller'],
    poster: 'https://image.tmdb.org/t/p/w500/ggFHVNu6YYI5L9pCfOacjizRGt.jpg',
    banner: 'https://image.tmdb.org/t/p/original/tsRy63Mu5cu8etL1X7ZLyf7UP1M.jpg',
    releaseYear: 2008,
    status: 'completed',
    personalRating: 9.9,
    personalReview: 'The greatest television series ever made. A character study of transformation.',
    whyItMattered: 'Showed me the complexity of human nature and moral ambiguity.',
    isFavorite: true,
    tags: ['Crime', 'Drama', 'Transformation', 'Masterpiece'],
    collections: ['Masterpieces', 'Peak Fiction', 'TV That Changed Everything'],
    watchHistory: [],
    createdAt: new Date('2008-01-20'),
    updatedAt: new Date('2008-01-20'),
  },
  {
    id: 'showcase-5',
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
    createdAt: new Date('2011-04-17'),
    updatedAt: new Date('2011-04-17'),
  },
  // Additional S-Tier Masterpieces
  {
    id: 'masterpiece-1',
    title: 'The Dark Knight',
    description: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.',
    type: 'movie',
    category: 'Action',
    genres: ['Action', 'Crime', 'Drama'],
    poster: 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
    banner: 'https://image.tmdb.org/t/p/original/nMKdUUepR0i5zn0y1T4CsSB5chy.jpg',
    releaseYear: 2008,
    status: 'completed',
    personalRating: 9.5,
    personalReview: 'Heath Ledger\'s Joker is legendary. A superhero film that transcends the genre.',
    whyItMattered: 'Changed my perspective on what comic book movies could be.',
    isFavorite: true,
    runtime: 152,
    tags: ['Superhero', 'Crime', 'Joker', 'Masterpiece'],
    collections: ['Masterpieces', 'Superhero', 'Christopher Nolan'],
    watchHistory: [],
    createdAt: new Date('2008-07-18'),
    updatedAt: new Date('2008-07-18'),
  },
  {
    id: 'masterpiece-2',
    title: 'The Shawshank Redemption',
    description: 'Two imprisoned men bond over a number of years, finding solace and eventual redemption through acts of common decency.',
    type: 'movie',
    category: 'Drama',
    genres: ['Drama'],
    poster: 'https://image.tmdb.org/t/p/w500/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg',
    banner: 'https://image.tmdb.org/t/p/original/kXfqcdQKsToO0OUXHcrrNCHDBzO.jpg',
    releaseYear: 1994,
    status: 'completed',
    personalRating: 9.7,
    personalReview: 'Hope is a good thing, maybe the best of things, and no good thing ever dies.',
    whyItMattered: 'A story about hope and friendship that stays with you forever.',
    isFavorite: true,
    runtime: 142,
    tags: ['Hope', 'Friendship', 'Prison', 'Classic'],
    collections: ['Masterpieces', 'Movies That Changed My Life', 'Classic Cinema'],
    watchHistory: [],
    createdAt: new Date('1994-09-23'),
    updatedAt: new Date('1994-09-23'),
  },
  {
    id: 'masterpiece-3',
    title: 'The Prestige',
    description: 'Two rival magicians engage in a competitive battle of one-upmanship with deadly consequences.',
    type: 'movie',
    category: 'Mystery',
    genres: ['Drama', 'Mystery', 'Thriller'],
    poster: 'https://image.tmdb.org/t/p/w500/lLz61g5yqks3Fg3DqGy0ZCgW9j.jpg',
    banner: 'https://image.tmdb.org/t/p/original/9Pb7V2qM5hC9J3X7ZLk9kq8j9z.jpg',
    releaseYear: 2006,
    status: 'completed',
    personalRating: 9.3,
    personalReview: 'Christopher Nolan\'s intricate puzzle about obsession and sacrifice.',
    whyItMattered: 'Showed me the cost of obsession and the art of the trick.',
    isFavorite: true,
    runtime: 130,
    tags: ['Magic', 'Obsession', 'Twist', 'Christopher Nolan'],
    collections: ['Masterpieces', 'Mind-Blowing Stories', 'Christopher Nolan'],
    watchHistory: [],
    createdAt: new Date('2006-10-20'),
    updatedAt: new Date('2006-10-20'),
  },
  {
    id: 'masterpiece-4',
    title: 'Shutter Island',
    description: 'Two U.S. Marshals investigate the disappearance of a patient from a hospital for the criminally insane.',
    type: 'movie',
    category: 'Psychological Thriller',
    genres: ['Mystery', 'Thriller', 'Drama'],
    poster: 'https://image.tmdb.org/t/p/w500/u5DeWyM5KkZ5v0GJ9X7ZLk9kq8j.jpg',
    banner: 'https://image.tmdb.org/t/p/original/5Lz61g5yqks3Fg3DqGy0ZCgW9j.jpg',
    releaseYear: 2010,
    status: 'completed',
    personalRating: 9.1,
    personalReview: 'Martin Scorsese\'s psychological thriller with a mind-bending twist.',
    whyItMattered: 'A masterclass in psychological storytelling.',
    isFavorite: true,
    runtime: 138,
    tags: ['Psychological', 'Thriller', 'Twist', 'Scorsese'],
    collections: ['Masterpieces', 'Psychological Thrillers', 'Mind-Blowing Stories'],
    watchHistory: [],
    createdAt: new Date('2010-02-19'),
    updatedAt: new Date('2010-02-19'),
  },
  {
    id: 'masterpiece-5',
    title: 'Whiplash',
    description: 'A promising young drummer enrolls at a cut-throat music conservatory where his dreams of greatness are mentored by an instructor who will stop at nothing to realize a student\'s potential.',
    type: 'movie',
    category: 'Drama',
    genres: ['Drama', 'Music'],
    poster: 'https://image.tmdb.org/t/p/w500/lLz61g5yqks3Fg3DqGy0ZCgW9j.jpg',
    banner: 'https://image.tmdb.org/t/p/original/5Lz61g5yqks3Fg3DqGy0ZCgW9j.jpg',
    releaseYear: 2014,
    status: 'completed',
    personalRating: 9.2,
    personalReview: 'An intense exploration of perfectionism and the cost of greatness.',
    whyItMattered: 'Showed me the thin line between passion and obsession.',
    isFavorite: true,
    runtime: 106,
    tags: ['Music', 'Drama', 'Perfectionism', 'Intense'],
    collections: ['Masterpieces', 'Emotional Stories', 'Modern Classics'],
    watchHistory: [],
    createdAt: new Date('2014-10-10'),
    updatedAt: new Date('2014-10-10'),
  },
  {
    id: 'masterpiece-6',
    title: 'Prisoners',
    description: 'When his daughter and her friend go missing, a desperate father takes matters into his own hands while the police pursue multiple leads.',
    type: 'movie',
    category: 'Thriller',
    genres: ['Crime', 'Drama', 'Mystery'],
    poster: 'https://image.tmdb.org/t/p/w500/u5DeWyM5KkZ5v0GJ9X7ZLk9kq8j.jpg',
    banner: 'https://image.tmdb.org/t/p/original/5Lz61g5yqks3Fg3DqGy0ZCgW9j.jpg',
    releaseYear: 2013,
    status: 'completed',
    personalRating: 9.0,
    personalReview: 'A gripping thriller that explores moral ambiguity in desperate times.',
    whyItMattered: 'A story that questions how far you would go to protect your family.',
    isFavorite: true,
    runtime: 153,
    tags: ['Thriller', 'Crime', 'Mystery', 'Dark'],
    collections: ['Masterpieces', 'Psychological Thrillers', 'Modern Classics'],
    watchHistory: [],
    createdAt: new Date('2013-09-20'),
    updatedAt: new Date('2013-09-20'),
  },
  // Anime Masterpieces
  {
    id: 'anime-1',
    title: 'Death Note',
    description: 'An intelligent high school student goes on a secret crusade to eliminate criminals from the world after discovering a notebook capable of killing anyone whose name is written into it.',
    type: 'anime',
    category: 'Psychological Thriller',
    genres: ['Mystery', 'Psychological', 'Thriller'],
    poster: 'https://image.tmdb.org/t/p/w500/7vjaCdMw15FEbXyLQTVa04URsPm.jpg',
    banner: 'https://image.tmdb.org/t/p/original/etj8E2o0Bud0HkONVQPjyCkIvpv.jpg',
    releaseYear: 2006,
    status: 'completed',
    personalRating: 9.2,
    personalReview: 'A psychological thriller that questions morality and justice.',
    whyItMattered: 'Showed me the power of moral ambiguity in storytelling.',
    isFavorite: true,
    tags: ['Psychological', 'Thriller', 'Supernatural', 'Shinigami'],
    collections: ['Masterpieces', 'Psychological Thrillers', 'Anime Classics'],
    watchHistory: [],
    createdAt: new Date('2006-10-04'),
    updatedAt: new Date('2006-10-04'),
  },
  {
    id: 'anime-2',
    title: 'Fullmetal Alchemist: Brotherhood',
    description: 'Two brothers search for a Philosopher\'s Stone after an attempt to revive their deceased mother goes awry.',
    type: 'anime',
    category: 'Adventure',
    genres: ['Action', 'Adventure', 'Fantasy'],
    poster: 'https://image.tmdb.org/t/p/w500/rTJ9qfQRbqyt6v5oMfiq6z9jB4.jpg',
    banner: 'https://image.tmdb.org/t/p/original/vM9u6Uf1f8ZBxHv5uRk9kq8j9z.jpg',
    releaseYear: 2009,
    status: 'completed',
    personalRating: 9.6,
    personalReview: 'The perfect anime. Emotional, philosophical, and beautifully animated.',
    whyItMattered: 'Taught me about sacrifice, brotherhood, and the cost of ambition.',
    isFavorite: true,
    tags: ['Adventure', 'Alchemy', 'Brotherhood', 'Emotional'],
    collections: ['Masterpieces', 'Anime I Recommend To Everyone', 'Emotional Stories'],
    watchHistory: [],
    createdAt: new Date('2009-04-05'),
    updatedAt: new Date('2009-04-05'),
  },
  {
    id: 'anime-3',
    title: 'Hunter x Hunter',
    description: 'Gon Freecss aspires to become a Hunter, an exceptional being capable of greatness. With his friends and his potential, he embarks on a journey to find his father.',
    type: 'anime',
    category: 'Adventure',
    genres: ['Action', 'Adventure', 'Fantasy'],
    poster: 'https://image.tmdb.org/t/p/w500/u5DeWyM5KkZ5v0GJ9X7ZLk9kq8j.jpg',
    banner: 'https://image.tmdb.org/t/p/original/5Lz61g5yqks3Fg3DqGy0ZCgW9j.jpg',
    releaseYear: 2011,
    status: 'completed',
    personalRating: 9.4,
    personalReview: 'A masterclass in world-building and character development.',
    whyItMattered: 'Showed me the power of friendship and determination.',
    isFavorite: true,
    tags: ['Adventure', 'Fantasy', 'Friendship', 'Shonen'],
    collections: ['Masterpieces', 'Anime I Recommend To Everyone', 'Adventure'],
    watchHistory: [],
    createdAt: new Date('2011-10-02'),
    updatedAt: new Date('2011-10-02'),
  },
  // Series Masterpieces
  {
    id: 'series-1',
    title: 'Better Call Saul',
    description: 'The trials and tribulations of criminal lawyer Jimmy McGill in the time leading up to establishing his strip-mall law office in Albuquerque, New Mexico.',
    type: 'series',
    category: 'Crime Drama',
    genres: ['Crime', 'Drama', 'Comedy'],
    poster: 'https://image.tmdb.org/t/p/w500/u5DeWyM5KkZ5v0GJ9X7ZLk9kq8j.jpg',
    banner: 'https://image.tmdb.org/t/p/original/5Lz61g5yqks3Fg3DqGy0ZCgW9j.jpg',
    releaseYear: 2015,
    status: 'completed',
    personalRating: 9.3,
    personalReview: 'A masterclass in character development and storytelling.',
    whyItMattered: 'Showed me that a prequel can be as good as the original.',
    isFavorite: true,
    tags: ['Crime', 'Drama', 'Character Study', 'Prequel'],
    collections: ['Masterpieces', 'TV That Changed Everything', 'Character Studies'],
    watchHistory: [],
    createdAt: new Date('2015-02-08'),
    updatedAt: new Date('2015-02-08'),
  },
  {
    id: 'series-2',
    title: 'The Boys',
    description: 'A group of vigilantes set out to take down corrupt superheroes who abuse their superpowers.',
    type: 'series',
    category: 'Superhero',
    genres: ['Action', 'Comedy', 'Crime'],
    poster: 'https://image.tmdb.org/t/p/w500/mY7SeH4HLLX7FytbN9kzzlUcwe7.jpg',
    banner: 'https://image.tmdb.org/t/p/original/3WXrRS6eZ0ifcpKQN4yDjPqCqj.jpg',
    releaseYear: 2019,
    status: 'completed',
    personalRating: 8.9,
    personalReview: 'A deconstruction of superhero culture with dark humor and social commentary.',
    whyItMattered: 'Showed me the dangers of unchecked power and celebrity worship.',
    isFavorite: true,
    tags: ['Superhero', 'Dark Comedy', 'Satire', 'Action'],
    collections: ['Modern Classics', 'Superhero', 'Dark Comedy'],
    watchHistory: [],
    createdAt: new Date('2019-07-26'),
    updatedAt: new Date('2019-07-26'),
  },
  {
    id: 'series-3',
    title: 'Peaky Blinders',
    description: 'A gangster family epic set in 1900s England, centering on a gang who sew razor blades in the peaks of their caps, and their fierce boss Tommy Shelby.',
    type: 'series',
    category: 'Crime Drama',
    genres: ['Crime', 'Drama'],
    poster: 'https://image.tmdb.org/t/p/w500/u5DeWyM5KkZ5v0GJ9X7ZLk9kq8j.jpg',
    banner: 'https://image.tmdb.org/t/p/original/5Lz61g5yqks3Fg3DqGy0ZCgW9j.jpg',
    releaseYear: 2013,
    status: 'completed',
    personalRating: 8.8,
    personalReview: 'Stylish, intense, and brilliantly acted. A modern crime epic.',
    whyItMattered: 'Showed me the power of style and atmosphere in storytelling.',
    isFavorite: true,
    tags: ['Crime', 'Drama', 'Period Piece', 'Gangster'],
    collections: ['Modern Classics', 'Crime Drama', 'Period Pieces'],
    watchHistory: [],
    createdAt: new Date('2013-09-12'),
    updatedAt: new Date('2013-09-12'),
  },
].map(item => {
  const validation = validateMediaArtwork(item.poster, item.banner, item.title);
  return {
    ...item,
    poster: validation.poster.url,
    banner: validation.backdrop.url,
  };
}) as MediaItem[];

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
