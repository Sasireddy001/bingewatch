// Auto-Tag Engine - Generates relevant tags based on content metadata

export interface TagRule {
  keywords?: string[];
  genres?: string[];
  rating?: { min?: number; max?: number };
  tags: string[];
}

const tagRules: TagRule[] = [
  // Sci-Fi tags
  {
    keywords: ['space', 'galaxy', 'planet', 'alien', 'spaceship', 'future', 'dystopia', 'cyberpunk'],
    genres: ['Sci-Fi', 'Science Fiction'],
    tags: ['Space', 'Futuristic', 'Mind-Bending'],
  },
  {
    keywords: ['time travel', 'parallel universe', 'timeline', 'loop', 'paradox'],
    genres: ['Sci-Fi'],
    tags: ['Time Travel', 'Mind-Bending'],
  },
  
  // Fantasy tags
  {
    keywords: ['magic', 'wizard', 'dragon', 'kingdom', 'medieval', 'sword', 'quest'],
    genres: ['Fantasy'],
    tags: ['Magic', 'Epic', 'Adventure'],
  },
  {
    keywords: ['dark fantasy', 'grimdark', 'mature'],
    genres: ['Fantasy'],
    tags: ['Dark Fantasy', 'Mature'],
  },
  
  // Action tags
  {
    keywords: ['explosion', 'fight', 'battle', 'war', 'combat', 'action', 'thriller'],
    genres: ['Action', 'Thriller'],
    tags: ['Action-Packed', 'Intense'],
  },
  
  // Horror tags
  {
    keywords: ['scary', 'horror', 'terror', 'ghost', 'zombie', 'monster', 'supernatural'],
    genres: ['Horror'],
    tags: ['Scary', 'Suspenseful', 'Dark'],
  },
  
  // Romance tags
  {
    keywords: ['love', 'romance', 'relationship', 'heart', 'wedding', 'couple'],
    genres: ['Romance'],
    tags: ['Romantic', 'Emotional'],
  },
  
  // Comedy tags
  {
    keywords: ['funny', 'comedy', 'humor', 'laugh', 'satire', 'parody'],
    genres: ['Comedy'],
    tags: ['Funny', 'Light-Hearted'],
  },
  
  // Drama tags
  {
    keywords: ['drama', 'emotional', 'tearjerker', 'tragedy', 'family', 'relationship'],
    genres: ['Drama'],
    tags: ['Emotional', 'Thought-Provoking'],
  },
  
  // Mystery tags
  {
    keywords: ['mystery', 'detective', 'crime', 'suspense', 'thriller', 'murder', 'investigation'],
    genres: ['Mystery', 'Crime', 'Thriller'],
    tags: ['Suspenseful', 'Mystery', 'Thriller'],
  },
  
  // Anime-specific tags
  {
    keywords: ['shonen', 'battle', 'tournament', 'power', 'friendship'],
    genres: ['Shonen'],
    tags: ['Shonen', 'Action', 'Friendship'],
  },
  {
    keywords: ['seinen', 'mature', 'psychological', 'dark', 'complex'],
    genres: ['Seinen'],
    tags: ['Seinen', 'Mature', 'Psychological'],
  },
  {
    keywords: ['isekai', 'another world', 'transported', 'fantasy world'],
    genres: ['Isekai'],
    tags: ['Isekai', 'Fantasy World'],
  },
  
  // Game-specific tags
  {
    keywords: ['rpg', 'role-playing', 'level', 'quest', 'character', 'story'],
    genres: ['RPG'],
    tags: ['Story-Driven', 'Character-Driven'],
  },
  {
    keywords: ['open world', 'exploration', 'sandbox', 'freedom'],
    genres: ['Open World', 'Adventure'],
    tags: ['Open World', 'Exploration'],
  },
  {
    keywords: ['fps', 'shooter', 'first-person', 'combat', 'multiplayer'],
    genres: ['FPS', 'Shooter'],
    tags: ['FPS', 'Competitive'],
  },
  {
    keywords: ['indie', 'independent', 'artistic', 'unique', 'creative'],
    genres: ['Indie'],
    tags: ['Indie', 'Creative', 'Unique'],
  },
  
  // Director/Creator tags
  {
    keywords: ['nolan', 'christopher nolan'],
    tags: ['Nolan', 'Mind-Bending', 'Complex'],
  },
  {
    keywords: ['tarantino', 'quentin tarantino'],
    tags: ['Tarantino', 'Stylized', 'Violent'],
  },
  {
    keywords: ['miyazaki', 'hayao miyazaki'],
    tags: ['Miyazaki', 'Beautiful', 'Whimsical'],
  },
  {
    keywords: ['kurosawa', 'akira kurosawa'],
    tags: ['Kurosawa', 'Classic', 'Masterpiece'],
  },
  
  // Rating-based tags
  {
    rating: { min: 9.5 },
    tags: ['Masterpiece', 'Must-Watch', 'Top-Tier', 'Life-Changing', 'Peak Cinema'],
  },
  {
    rating: { min: 9, max: 9.4 },
    tags: ['Excellent', 'Highly-Rated', 'Masterpiece Candidate'],
  },
  {
    rating: { min: 8, max: 8.9 },
    tags: ['Great', 'Solid', 'Highly-Rated'],
  },
  {
    rating: { min: 7, max: 7.9 },
    tags: ['Great', 'Solid'],
  },
  
  // Personal Archive Tags (unique to SasiHub)
  {
    keywords: ['emotional', 'tearjerker', 'heartbreaking', 'moving', 'powerful', 'touching'],
    genres: ['Drama'],
    tags: ['Emotional Damage', 'Cried', 'Soul-Stirring', 'Life-Changing'],
  },
  {
    keywords: ['philosophical', 'existential', 'meaning of life', 'consciousness', 'deep'],
    genres: ['Sci-Fi', 'Drama'],
    tags: ['Philosophical', 'Mind-Expanding', 'Thought-Provoking', 'Life-Changing'],
  },
  {
    keywords: ['perfect ending', 'satisfying conclusion', 'closure', 'ending'],
    tags: ['Perfect Ending', 'Satisfying Conclusion'],
  },
  {
    keywords: ['rewatch', 'watch again', 're-watchable'],
    tags: ['High Rewatch Value', 'Rewatchable'],
  },
  {
    keywords: ['peak', 'best ever', 'greatest', 'top tier'],
    tags: ['Peak Cinema', 'Peak Anime', 'Peak Series', 'Peak Fiction', 'Masterpiece'],
  },
  {
    keywords: ['beautiful', 'stunning', 'gorgeous', 'visual', 'art'],
    genres: ['Animation', 'Fantasy'],
    tags: ['Beautiful', 'Visual Masterpiece', 'Artistic'],
  },
  {
    keywords: ['complex', 'confusing', 'mind-bending', 'puzzle', 'twist'],
    genres: ['Sci-Fi', 'Thriller', 'Mystery'],
    tags: ['Mind-Bending', 'Complex', 'Thought-Provoking', 'Mind-Blowing Reveal'],
  },
  {
    keywords: ['epic', 'grand', 'scale', 'massive', 'journey'],
    tags: ['Epic', 'Grand Scale', 'Masterpiece'],
  },
  {
    keywords: ['character', 'character-driven', 'character study'],
    tags: ['Character-Driven', 'Character Study'],
  },
  {
    keywords: ['story', 'storytelling', 'narrative', 'plot'],
    tags: ['Story-Driven', 'Great Storytelling'],
  },
  {
    keywords: ['obsession', 'obsessed', 'addictive', 'cant stop watching'],
    tags: ['Obsession-Worthy', 'Binge-Worthy'],
  },
  {
    keywords: ['comfort', 'relaxing', 'cozy', 'feel good', 'comforting'],
    tags: ['Comfort Watch', 'Feel-Good', 'Cozy'],
  },
  {
    keywords: ['favorite', 'all time', 'best', 'love', 'adore'],
    tags: ['All-Time Favorite', 'Personal Favorite'],
  },
];

export function generateAutoTags(
  title: string,
  description: string,
  genres: string[],
  rating?: number
): string[] {
  const text = `${title} ${description}`.toLowerCase();
  const autoTags = new Set<string>();

  // Apply tag rules
  for (const rule of tagRules) {
    let match = false;

    // Check keywords
    if (rule.keywords) {
      match = rule.keywords.some((keyword) => text.includes(keyword.toLowerCase()));
    }

    // Check genres
    if (!match && rule.genres) {
      match = rule.genres.some((genre) => genres.includes(genre));
    }

    // Check rating
    if (!match && rule.rating) {
      if (rating !== undefined) {
        if (rule.rating.min !== undefined && rating < rule.rating.min) {
          match = false;
        } else if (rule.rating.max !== undefined && rating > rule.rating.max) {
          match = false;
        } else if (rule.rating.min !== undefined) {
          match = true;
        }
      }
    }

    if (match) {
      rule.tags.forEach((tag) => autoTags.add(tag));
    }
  }

  // Add type-specific tags
  if (genres.includes('Sci-Fi') && genres.includes('Horror')) {
    autoTags.add('Sci-Fi Horror');
  }
  if (genres.includes('Action') && genres.includes('Comedy')) {
    autoTags.add('Action Comedy');
  }
  if (genres.includes('Romance') && genres.includes('Drama')) {
    autoTags.add('Romance Drama');
  }

  return Array.from(autoTags);
}
