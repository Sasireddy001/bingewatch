// Auto-Collection Engine - Automatically places content into collections

export interface CollectionRule {
  name: string;
  conditions: {
    rating?: { min?: number; max?: number };
    genres?: string[];
    tags?: string[];
    type?: 'movie' | 'anime' | 'series' | 'game';
    year?: { min?: number; max?: number };
  };
  priority: number;
}

const collectionRules: CollectionRule[] = [
  // DISABLED: All auto-collection logic - manual control only
  // {
  //   name: 'Masterpieces',
  //   conditions: {
  //     rating: { min: 9 },
  //   },
  //   priority: 1,
  // },
  // {
  //   name: 'Must Watch',
  //   conditions: {
  //     rating: { min: 8, max: 8.9 },
  //   },
  //   priority: 2,
  // },
  // {
  //   name: 'Must Play',
  //   conditions: {
  //     type: 'game',
  //     rating: { min: 8 },
  //   },
  //   priority: 2,
  // },
  // {
  //   name: 'Mind-Blowing',
  //   conditions: {
  //     tags: ['Mind-Bending', 'Complex', 'Psychological'],
  //   },
  //   priority: 3,
  // },
  // {
  //   name: 'Hidden Gems',
  //   conditions: {
  //     rating: { min: 7, max: 8.4 },
  //     tags: ['Indie', 'Underrated', 'Cult Classic'],
  //   },
  //   priority: 4,
  // },
  // {
  //   name: 'Top Movies',
  //   conditions: {
  //     type: 'movie',
  //     rating: { min: 8 },
  //   },
  //   priority: 5,
  // },
  // {
  //   name: 'Top Anime',
  //   conditions: {
  //     type: 'anime',
  //     rating: { min: 8 },
  //   },
  //   priority: 5,
  // },
  // {
  //   name: 'Top Series',
  //   conditions: {
  //     type: 'series',
  //     rating: { min: 8 },
  //   },
  //   priority: 5,
  // },
  // {
  //   name: 'Top Games',
  //   conditions: {
  //     type: 'game',
  //     rating: { min: 8 },
  //   },
  //   priority: 5,
  // },
  // {
  //   name: 'Classics',
  //   conditions: {
  //     year: { max: 2000 },
  //     rating: { min: 8 },
  //   },
  //   priority: 6,
  // },
  // {
  //   name: 'Recent Favorites',
  //   conditions: {
  //     year: { min: 2020 },
  //     rating: { min: 7 },
  //   },
  //   priority: 7,
  // },
];

export function autoAssignCollections(
  title: string,
  type: 'movie' | 'anime' | 'series' | 'game' | 'music',
  genres: string[],
  tags: string[],
  rating: number,
  year: number
): string[] {
  const assignedCollections: string[] = [];

  for (const rule of collectionRules) {
    let match = true;

    // Check type
    if (rule.conditions.type && rule.conditions.type !== type) {
      match = false;
    }

    // Check rating
    if (match && rule.conditions.rating) {
      if (rule.conditions.rating.min !== undefined && (!rating || rating < rule.conditions.rating.min)) {
        match = false;
      }
      if (rule.conditions.rating.max !== undefined && (!rating || rating > rule.conditions.rating.max)) {
        match = false;
      }
    }

    // Check genres
    if (match && rule.conditions.genres) {
      const hasGenre = rule.conditions.genres.some((genre) => genres.includes(genre));
      if (!hasGenre) {
        match = false;
      }
    }

    // Check tags
    if (match && rule.conditions.tags) {
      const hasTag = rule.conditions.tags.some((tag) => tags.includes(tag));
      if (!hasTag) {
        match = false;
      }
    }

    // Check year
    if (match && rule.conditions.year) {
      if (rule.conditions.year.min !== undefined && year < rule.conditions.year.min) {
        match = false;
      }
      if (rule.conditions.year.max !== undefined && year > rule.conditions.year.max) {
        match = false;
      }
    }

    if (match) {
      assignedCollections.push(rule.name);
    }
  }

  // Sort by priority
  return assignedCollections.sort((a, b) => {
    const aPriority = collectionRules.find((r) => r.name === a)?.priority || 999;
    const bPriority = collectionRules.find((r) => r.name === b)?.priority || 999;
    return aPriority - bPriority;
  });
}

export function ensureCollectionsExist(existingCollections: string[]): string[] {
  const requiredCollections = [
    // DISABLED: Masterpieces should only be manually created
    // 'Masterpieces',
    'Must Watch',
    'Must Play',
    'Mind-Blowing',
    'Hidden Gems',
    'Top Movies',
    'Top Anime',
    'Top Series',
    'Top Games',
    'Classics',
    'Recent Favorites',
  ];

  return requiredCollections.filter((col) => !existingCollections.includes(col));
}
