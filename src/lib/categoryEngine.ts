// Auto-Categorization Engine - Determines genres, subgenres, and content type

export interface CategoryRule {
  keywords: string[];
  primaryGenre: string;
  subgenres: string[];
  confidence: number;
}

const categoryRules: CategoryRule[] = [
  // Sci-Fi
  {
    keywords: ['space', 'galaxy', 'planet', 'alien', 'spaceship', 'future', 'dystopia', 'cyberpunk', 'robot', 'ai', 'time travel'],
    primaryGenre: 'Sci-Fi',
    subgenres: ['Space Opera', 'Cyberpunk', 'Dystopian', 'Time Travel', 'Hard Sci-Fi'],
    confidence: 0.9,
  },
  
  // Fantasy
  {
    keywords: ['magic', 'wizard', 'dragon', 'kingdom', 'medieval', 'sword', 'quest', 'fairy', 'mythology', 'supernatural'],
    primaryGenre: 'Fantasy',
    subgenres: ['High Fantasy', 'Dark Fantasy', 'Urban Fantasy', 'Epic Fantasy'],
    confidence: 0.9,
  },
  
  // Horror
  {
    keywords: ['scary', 'horror', 'terror', 'ghost', 'zombie', 'monster', 'supernatural', 'slasher', 'psychological horror'],
    primaryGenre: 'Horror',
    subgenres: ['Slasher', 'Psychological', 'Supernatural', 'Gore', 'Thriller'],
    confidence: 0.85,
  },
  
  // Action
  {
    keywords: ['explosion', 'fight', 'battle', 'war', 'combat', 'action', 'martial arts', 'gun', 'weapon'],
    primaryGenre: 'Action',
    subgenres: ['Martial Arts', 'War', 'Military', 'Spy', 'Superhero'],
    confidence: 0.8,
  },
  
  // Thriller
  {
    keywords: ['thriller', 'suspense', 'mystery', 'crime', 'investigation', 'detective', 'kidnapping', 'conspiracy'],
    primaryGenre: 'Thriller',
    subgenres: ['Psychological', 'Crime', 'Mystery', 'Espionage'],
    confidence: 0.85,
  },
  
  // Drama
  {
    keywords: ['drama', 'emotional', 'family', 'relationship', 'tragedy', 'tearjerker', 'character study', 'realistic'],
    primaryGenre: 'Drama',
    subgenres: ['Family Drama', 'Period Drama', 'Character Study', 'Tragedy'],
    confidence: 0.7,
  },
  
  // Romance
  {
    keywords: ['love', 'romance', 'relationship', 'heart', 'wedding', 'couple', 'dating', 'romantic'],
    primaryGenre: 'Romance',
    subgenres: ['Romantic Comedy', 'Historical Romance', 'Drama Romance'],
    confidence: 0.85,
  },
  
  // Comedy
  {
    keywords: ['funny', 'comedy', 'humor', 'laugh', 'satire', 'parody', 'slapstick', 'romantic comedy'],
    primaryGenre: 'Comedy',
    subgenres: ['Satire', 'Dark Comedy', 'Romantic Comedy', 'Slapstick'],
    confidence: 0.8,
  },
  
  // Animation
  {
    keywords: ['animated', 'animation', 'cartoon', 'anime', 'cgi', '2d', '3d', 'pixar', 'disney', 'ghibli'],
    primaryGenre: 'Animation',
    subgenres: ['CGI', 'Hand-Drawn', 'Stop Motion', 'Anime'],
    confidence: 0.95,
  },
  
  // Documentary
  {
    keywords: ['documentary', 'true story', 'based on true events', 'biography', 'historical', 'educational'],
    primaryGenre: 'Documentary',
    subgenres: ['Biographical', 'Historical', 'Nature', 'True Crime'],
    confidence: 0.9,
  },
  
  // Crime
  {
    keywords: ['crime', 'criminal', 'heist', 'robbery', 'murder', 'investigation', 'police', 'detective', 'mafia'],
    primaryGenre: 'Crime',
    subgenres: ['Heist', 'Police Procedural', 'Mafia', 'True Crime'],
    confidence: 0.85,
  },
  
  // Adventure
  {
    keywords: ['adventure', 'journey', 'quest', 'expedition', 'exploration', 'treasure', 'survival'],
    primaryGenre: 'Adventure',
    subgenres: ['Survival', 'Treasure Hunt', 'Epic Journey'],
    confidence: 0.8,
  },
  
  // Mystery
  {
    keywords: ['mystery', 'puzzle', 'detective', 'investigation', 'clue', 'whodunit', 'suspense'],
    primaryGenre: 'Mystery',
    subgenres: ['Whodunit', 'Police Procedural', 'Cozy Mystery'],
    confidence: 0.85,
  },
];

export interface AutoCategoryResult {
  primaryGenre: string;
  subgenres: string[];
  confidence: number;
  contentCategory: 'movie' | 'anime' | 'series' | 'game' | 'music';
}

export function autoCategorize(
  title: string,
  description: string,
  type: 'movie' | 'anime' | 'series' | 'game' | 'music'
): AutoCategoryResult {
  const text = `${title} ${description}`.toLowerCase();
  
  let bestMatch: CategoryRule | null = null;
  let highestConfidence = 0;

  // Find best matching category
  for (const rule of categoryRules) {
    const matchCount = rule.keywords.filter((keyword) => text.includes(keyword.toLowerCase())).length;
    
    if (matchCount > 0) {
      const confidence = (matchCount / rule.keywords.length) * rule.confidence;
      
      if (confidence > highestConfidence) {
        highestConfidence = confidence;
        bestMatch = rule;
      }
    }
  }

  // Default to Drama if no match
  if (!bestMatch) {
    return {
      primaryGenre: 'Drama',
      subgenres: [],
      confidence: 0.3,
      contentCategory: type,
    };
  }

  return {
    primaryGenre: bestMatch.primaryGenre,
    subgenres: bestMatch.subgenres.slice(0, 3), // Top 3 subgenres
    confidence: highestConfidence,
    contentCategory: type,
  };
}

export function suggestCategory(
  title: string,
  description: string,
  type: 'movie' | 'anime' | 'series' | 'game' | 'music'
): string {
  const result = autoCategorize(title, description, type);
  
  // Map to existing category options
  const categoryMap: Record<string, string> = {
    'Sci-Fi': 'Sci-Fi',
    'Fantasy': 'Fantasy',
    'Horror': 'Horror',
    'Action': 'Action',
    'Thriller': 'Thriller',
    'Drama': 'Drama',
    'Romance': 'Romance',
    'Comedy': 'Comedy',
    'Animation': 'Animation',
    'Documentary': 'Documentary',
    'Crime': 'Crime',
    'Adventure': 'Adventure',
    'Mystery': 'Mystery',
  };

  return categoryMap[result.primaryGenre] || 'Drama';
}
