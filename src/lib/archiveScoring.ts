// Archive Candidate Scoring Engine
// Evaluates items for inclusion in the curated personal archive

export interface ArchiveScore {
  total: number; // 0-100
  breakdown: {
    externalRating: number; // 0-40 points
    genreQuality: number; // 0-30 points
    tagMatches: number; // 0-20 points
    personalRules: number; // 0-10 points
  };
  recommendation: 'Masterpiece Candidate' | 'Strong Addition' | 'Good Archive Entry' | 'Review Carefully';
}

export interface CuratedMetadata {
  // Personal ratings
  personalRating: number;        // 0-10
  masterpieceScore: number;       // 0-100
  rewatchValue: number;          // 0-10
  
  // Quality dimensions
  endingQuality: number;         // 0-10
  soundtrackQuality: number;     // 0-10
  emotionalImpact: number;       // 0-10
  visualQuality: number;         // 0-10
  storytellingQuality: number;   // 0-10
  
  // Personal notes
  whyItMattered: string;
  archiveReason: string;         // Why this item is in the archive
  favoriteCharacter: string;
  favoriteScene: string;
  memorableQuotes: string[];
  
  // Archive status
  archiveStatus: 'Masterpiece' | 'Excellent' | 'Good' | 'Average';
  archivePriority: 1 | 2 | 3 | 4 | 5;  // 1=Supplemental, 5=Core Identity
}

export interface ArchiveScore {
  total: number; // 0-100
  breakdown: {
    externalRating: number; // 0-40 points
    genreQuality: number; // 0-30 points
    tagMatches: number; // 0-20 points
    personalRules: number; // 0-10 points
  };
  recommendation: 'Masterpiece Candidate' | 'Strong Addition' | 'Good Archive Entry' | 'Review Carefully';
}

export interface CuratedMetadata {
  // Personal ratings
  personalRating: number;        // 0-10
  masterpieceScore: number;       // 0-100
  rewatchValue: number;          // 0-10
  
  // Quality dimensions
  endingQuality: number;         // 0-10
  soundtrackQuality: number;     // 0-10
  emotionalImpact: number;       // 0-10
  visualQuality: number;         // 0-10
  storytellingQuality: number;   // 0-10
  
  // Personal notes
  whyItMattered: string;
  archiveReason: string;         // Why this item is in the archive
  favoriteCharacter: string;
  favoriteScene: string;
  memorableQuotes: string[];
  
  // Archive status
  archiveStatus: 'Masterpiece' | 'Excellent' | 'Good' | 'Average';
  archivePriority: 1 | 2 | 3 | 4 | 5;  // 1=Supplemental, 5=Core Identity
}

// Genre quality weights (higher = more valuable in archive)
const genreQualityWeights: Record<string, number> = {
  // High-value genres
  'Sci-Fi': 0.95,
  'Science Fiction': 0.95,
  'Fantasy': 0.90,
  'Animation': 0.90,
  'Drama': 0.85,
  'Thriller': 0.80,
  'Mystery': 0.80,
  'Horror': 0.75,
  'Action': 0.70,
  'Adventure': 0.75,
  'Comedy': 0.65,
  'Romance': 0.70,
  'Crime': 0.75,
  'Documentary': 0.80,
  
  // Anime-specific
  'Shonen': 0.75,
  'Seinen': 0.85,
  'Isekai': 0.70,
  
  // Game-specific
  'RPG': 0.85,
  'Open World': 0.80,
  'Indie': 0.75,
  'FPS': 0.70,
};

// Personal preference rules
const personalRules: {
  keywords: string[];
  genres: string[];
  tags: string[];
  score: number;
}[] = [
  // High-value keywords
  {
    keywords: ['masterpiece', 'classic', 'legendary', 'iconic', 'groundbreaking'],
    genres: [],
    tags: [],
    score: 10,
  },
  // Favorite directors/creators
  {
    keywords: ['nolan', 'christopher nolan', 'miyazaki', 'hayao miyazaki', 'kurosawa'],
    genres: [],
    tags: [],
    score: 10,
  },
  // High-value genres
  {
    keywords: [],
    genres: ['Sci-Fi', 'Fantasy', 'Animation'],
    tags: [],
    score: 8,
  },
  // Mind-bending content
  {
    keywords: ['mind-bending', 'complex', 'philosophical', 'thought-provoking'],
    genres: [],
    tags: ['Mind-Bending', 'Philosophical'],
    score: 9,
  },
  // Emotional impact
  {
    keywords: ['emotional', 'moving', 'powerful', 'touching'],
    genres: [],
    tags: ['Emotional Damage', 'Soul-Stirring'],
    score: 8,
  },
];

export function calculateArchiveScore(
  title: string,
  description: string,
  genres: string[],
  tags: string[],
  externalRating: number
): ArchiveScore {
  let score = 0;
  const breakdown = {
    externalRating: 0,
    genreQuality: 0,
    tagMatches: 0,
    personalRules: 0,
  };

  // 1. External Rating (40% weight)
  // Normalize to 0-40 scale
  const normalizedRating = Math.min(10, externalRating);
  breakdown.externalRating = Math.round((normalizedRating / 10) * 40);
  score += breakdown.externalRating;

  // 2. Genre Quality (30% weight)
  const genreScore = calculateGenreQualityScore(genres);
  breakdown.genreQuality = Math.round(genreScore * 30);
  score += breakdown.genreQuality;

  // 3. Tag Matches (20% weight)
  const tagScore = calculateTagQualityScore(tags);
  breakdown.tagMatches = Math.round(tagScore * 20);
  score += breakdown.tagMatches;

  // 4. Personal Rules (10% weight)
  const personalScore = calculatePersonalRuleScore(title, description, genres, tags);
  breakdown.personalRules = personalScore;
  score += breakdown.personalRules;

  // Cap at 100
  score = Math.min(100, score);

  // Determine recommendation
  let recommendation: ArchiveScore['recommendation'];
  if (score >= 95) {
    recommendation = 'Masterpiece Candidate';
  } else if (score >= 90) {
    recommendation = 'Strong Addition';
  } else if (score >= 80) {
    recommendation = 'Good Archive Entry';
  } else {
    recommendation = 'Review Carefully';
  }

  return {
    total: score,
    breakdown,
    recommendation,
  };
}

function calculateGenreQualityScore(genres: string[]): number {
  if (!genres || genres.length === 0) return 0.5;

  let totalWeight = 0;
  let count = 0;

  genres.forEach((genre) => {
    const weight = genreQualityWeights[genre] || 0.5;
    totalWeight += weight;
    count++;
  });

  return count > 0 ? totalWeight / count : 0.5;
}

function calculateTagQualityScore(tags: string[]): number {
  if (!tags || tags.length === 0) return 0.3;

  // High-value tags
  const highValueTags = [
    'Masterpiece',
    'Mind-Bending',
    'Life-Changing',
    'Philosophical',
    'Perfect Ending',
    'Peak Cinema',
    'Peak Anime',
    'Emotional Damage',
    'Soul-Stirring',
    'Time Travel',
    'Must-Watch',
    'Top-Tier',
  ];

  const matchCount = tags.filter((tag) => highValueTags.includes(tag)).length;
  return Math.min(1, matchCount / 3 + 0.3); // Bonus for high-value tags
}

function calculatePersonalRuleScore(
  title: string,
  description: string,
  genres: string[],
  tags: string[]
): number {
  const text = `${title} ${description}`.toLowerCase();
  let maxScore = 0;

  personalRules.forEach((rule) => {
    let match = false;

    // Check keywords
    if (rule.keywords.length > 0) {
      match = rule.keywords.some((keyword) => text.includes(keyword.toLowerCase()));
    }

    // Check genres
    if (!match && rule.genres.length > 0) {
      match = rule.genres.some((genre) => genres.includes(genre));
    }

    // Check tags
    if (!match && rule.tags.length > 0) {
      match = rule.tags.some((tag) => tags.includes(tag));
    }

    if (match && rule.score > maxScore) {
      maxScore = rule.score;
    }
  });

  return maxScore;
}

export function createDefaultCuratedMetadata(): CuratedMetadata {
  return {
    personalRating: 0,
    masterpieceScore: 0,
    rewatchValue: 0,
    endingQuality: 0,
    soundtrackQuality: 0,
    emotionalImpact: 0,
    visualQuality: 0,
    storytellingQuality: 0,
    whyItMattered: '',
    archiveReason: '',
    favoriteCharacter: '',
    favoriteScene: '',
    memorableQuotes: [],
    archiveStatus: 'Average',
    archivePriority: 3,  // Default to "Recommended"
  };
}

export function generateArchiveEntry(
  item: any,
  curatedMetadata: CuratedMetadata
): string {
  const entry = {
    id: `archive-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    title: item.title,
    originalTitle: item.originalTitle,
    description: item.description,
    type: item.type,
    category: item.category,
    genres: item.genres,
    poster: item.poster,
    banner: item.banner,
    releaseYear: item.year,
    releaseDate: item.releaseDate,
    status: item.status,
    personalRating: curatedMetadata.personalRating,
    personalReview: curatedMetadata.whyItMattered,
    whyItMattered: curatedMetadata.whyItMattered,
    isFavorite: item.isFavorite,
    runtime: item.runtime,
    platform: item.platform,
    language: item.language,
    tags: item.tags,
    collections: item.collections,
    providerMetadata: item.providerMetadata,
    watchHistory: [],
    // Curated metadata
    masterpieceScore: curatedMetadata.masterpieceScore,
    rewatchValue: curatedMetadata.rewatchValue,
    endingQuality: curatedMetadata.endingQuality,
    soundtrackQuality: curatedMetadata.soundtrackQuality,
    emotionalImpact: curatedMetadata.emotionalImpact,
    visualQuality: curatedMetadata.visualQuality,
    storytellingQuality: curatedMetadata.storytellingQuality,
    favoriteCharacter: curatedMetadata.favoriteCharacter,
    favoriteScene: curatedMetadata.favoriteScene,
    memorableQuotes: curatedMetadata.memorableQuotes,
    archiveStatus: curatedMetadata.archiveStatus,
    archiveReason: curatedMetadata.archiveReason,
    archivePriority: curatedMetadata.archivePriority,
    addedAt: new Date().toISOString(),
  };

  return JSON.stringify(entry, null, 2);
}
