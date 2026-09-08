// Masterpiece Detector - Rule engine for identifying masterpieces

export interface MasterpieceRule {
  name: string;
  conditions: {
    rating?: { min: number };
    genres?: string[];
    tags?: string[];
    type?: 'movie' | 'anime' | 'series' | 'game';
    year?: { min?: number; max?: number };
    director?: string[];
    studio?: string[];
  };
  weight: number;
}

const masterpieceRules: MasterpieceRule[] = [
  {
    name: 'High Rating Masterpiece',
    conditions: {
      rating: { min: 9.5 },
    },
    weight: 10,
  },
  {
    name: 'Classic Masterpiece',
    conditions: {
      rating: { min: 8.5 },
      year: { max: 2000 },
    },
    weight: 9,
  },
  {
    name: 'Sci-Fi Masterpiece',
    conditions: {
      rating: { min: 8.5 },
      genres: ['Sci-Fi'],
    },
    weight: 8,
  },
  {
    name: 'Anime Masterpiece',
    conditions: {
      rating: { min: 9 },
      type: 'anime',
    },
    weight: 8,
  },
  {
    name: 'Game Masterpiece',
    conditions: {
      rating: { min: 9 },
      type: 'game',
    },
    weight: 8,
  },
  {
    name: 'Nolan Masterpiece',
    conditions: {
      rating: { min: 8 },
      director: ['Christopher Nolan', 'Nolan'],
    },
    weight: 9,
  },
  {
    name: 'Miyazaki Masterpiece',
    conditions: {
      rating: { min: 8 },
      studio: ['Studio Ghibli', 'Ghibli', 'Miyazaki'],
    },
    weight: 9,
  },
  {
    name: 'Mind-Bending Masterpiece',
    conditions: {
      rating: { min: 8.5 },
      tags: ['Mind-Bending', 'Complex', 'Psychological'],
    },
    weight: 7,
  },
  {
    name: 'Critically Acclaimed',
    conditions: {
      rating: { min: 8.5 },
      genres: ['Drama', 'Thriller', 'Mystery'],
    },
    weight: 7,
  },
];

export interface MasterpieceResult {
  isMasterpiece: boolean;
  confidence: number;
  matchedRules: string[];
  score: number;
}

export function detectMasterpiece(
  title: string,
  type: 'movie' | 'anime' | 'series' | 'game' | 'music',
  genres: string[],
  tags: string[],
  rating: number,
  year: number
): MasterpieceResult {
  const matchedRules: string[] = [];
  let totalScore = 0;

  for (const rule of masterpieceRules) {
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

    // Check director/studio (simplified - would need metadata)
    if (match && (rule.conditions.director || rule.conditions.studio)) {
      const text = title.toLowerCase();
      const hasCreator = [
        ...(rule.conditions.director || []),
        ...(rule.conditions.studio || []),
      ].some((creator) => text.includes(creator.toLowerCase()));
      if (!hasCreator) {
        match = false;
      }
    }

    if (match) {
      matchedRules.push(rule.name);
      totalScore += rule.weight;
    }
  }

  const isMasterpiece = totalScore >= 15;
  const confidence = Math.min(totalScore / 30, 1); // Normalize to 0-1

  return {
    isMasterpiece,
    confidence,
    matchedRules,
    score: totalScore,
  };
}

export function shouldAddToMasterpieces(result: MasterpieceResult): boolean {
  return result.isMasterpiece && result.confidence >= 0.5;
}
