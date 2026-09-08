/**
 * Artwork Validation Layer
 * STRICT VALIDATION: Artwork Title MUST MATCH Content Title
 * If validation fails, returns placeholder or correct artwork
 */

export interface ArtworkValidationResult {
  isValid: boolean;
  url: string;
  error?: string;
}

// Known correct artwork URLs for key titles - STRICT MAPPING
const KNOWN_ARTWORK: Record<string, { poster: string; backdrop: string }> = {
  'Attack on Titan': {
    poster: 'https://image.tmdb.org/t/p/w500/hTP1DtLGFamjfu8WqjnuQdP1n4i.jpg',
    backdrop: 'https://image.tmdb.org/t/p/original/3T5N0Fg6hE3lE6JHJJPKrjtdI4j.jpg',
  },
  'Fight Club': {
    poster: 'https://image.tmdb.org/t/p/w500/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg',
    backdrop: 'https://image.tmdb.org/t/p/original/hZkgoQYus5vegHoetLkCJzb17zJ.jpg',
  },
  'Game of Thrones': {
    poster: 'https://image.tmdb.org/t/p/w500/1XS1oqL89opfnbLl8WnZY1O1uJx.jpg',
    backdrop: 'https://image.tmdb.org/t/p/original/suopoADq0k8YZr4dQXcU6pToj6s.jpg',
  },
  'Lana Del Rey': {
    poster: '/lana-del-rey.jpg',
    backdrop: '/lana-del-rey.jpg',
  },
  'Dragon City': {
    poster: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8d/Dragon_City_logo_2022.png/440px-Dragon_City_logo_2022.png',
    backdrop: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8d/Dragon_City_logo_2022.png/1200px-Dragon_City_logo_2022.png',
  },
  'Clash Royale': {
    poster: 'https://cdn.wikioasis.org/logomediawiki/thumb/2/2e/Clash_Royale_logo.webp/300px-Clash_Royale_logo.webp.png',
    backdrop: 'https://cdn.wikioasis.org/logomediawiki/thumb/2/2e/Clash_Royale_logo.webp/1200px-Clash_Royale_logo.webp.png',
  },
  'Free Fire': {
    poster: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Free_Fire_New_Logo.svg/440px-Free_Fire_New_Logo.svg.png',
    backdrop: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Free_Fire_New_Logo.svg/1200px-Free_Fire_New_Logo.svg.png',
  },
  'Shape of You': {
    poster: 'https://upload.wikimedia.org/wikipedia/en/thumb/9/9f/Ed_Sheeran_-_%C3%B7_%28Divide%29.png/440px-Ed_Sheeran_-_%C3%B7_%28Divide%29.png',
    backdrop: 'https://upload.wikimedia.org/wikipedia/en/thumb/9/9f/Ed_Sheeran_-_%C3%B7_%28Divide%29.png/1200px-Ed_Sheeran_-_%C3%B7_%28Divide%29.png',
  },
  'Perfect': {
    poster: 'https://upload.wikimedia.org/wikipedia/en/thumb/9/9f/Ed_Sheeran_-_%C3%B7_%28Divide%29.png/440px-Ed_Sheeran_-_%C3%B7_%28Divide%29.png',
    backdrop: 'https://upload.wikimedia.org/wikipedia/en/thumb/9/9f/Ed_Sheeran_-_%C3%B7_%28Divide%29.png/1200px-Ed_Sheeran_-_%C3%B7_%28Divide%29.png',
  },
};

// Blacklisted artwork URLs that should NEVER be used (wrong artwork for different titles)
// These are URLs that belong to other content and should not be displayed for different titles
const BLACKLISTED_ARTWORK: string[] = [];

/**
 * Validate artwork URL with STRICT title matching
 * Rules:
 * 1. Must be a valid URL
 * 2. Must be from trusted sources (TMDB, Jikan, RAWG, etc.)
 * 3. Must not be empty
 * 4. Must not be blacklisted
 * 5. For known titles, MUST match known correct URLs exactly
 * 6. If mismatch detected, use correct artwork or placeholder
 */
export function validateArtwork(
  url: string,
  type: 'poster' | 'backdrop',
  title?: string
): ArtworkValidationResult {
  // Check if URL is empty
  if (!url || url.trim() === '') {
    return {
      isValid: false,
      url: getPlaceholder(type),
      error: 'URL is empty',
    };
  }

  // Check if URL is valid
  try {
    // Allow relative URLs (local files) - skip all other checks
    if (url.startsWith('/')) {
      return {
        isValid: true,
        url: url,
      };
    }
    new URL(url);
  } catch {
    return {
      isValid: false,
      url: getPlaceholder(type),
      error: 'Invalid URL',
    };
  }

  // Check if URL is blacklisted (e.g., wrong artwork for different title)
  const isBlacklisted = BLACKLISTED_ARTWORK.some(blacklisted => url.includes(blacklisted));
  if (isBlacklisted) {
    console.error(`Blacklisted artwork detected for "${title}": ${url}`);
    // If we have known artwork for this title, use it
    if (title && KNOWN_ARTWORK[title]) {
      const correctUrl = type === 'poster' ? KNOWN_ARTWORK[title].poster : KNOWN_ARTWORK[title].backdrop;
      return {
        isValid: false,
        url: correctUrl,
        error: 'Blacklisted artwork - using correct artwork',
      };
    }
    return {
      isValid: false,
      url: getPlaceholder(type),
      error: 'Blacklisted artwork',
    };
  }

  // Check if URL is from trusted source (skip for relative URLs)
  if (url.startsWith('/')) {
    // Relative URLs are always valid
    return {
      isValid: true,
      url: url,
    };
  }

  const trustedDomains = [
    'image.tmdb.org',
    'cdn.cloudflare.steamstatic.com',
    'play-lh.googleusercontent.com',
    'raw.githubusercontent.com',
    'images.unsplash.com',
    'upload.wikimedia.org',
    'cdn.wikioasis.org',
    'localhost',
  ];

  const urlObj = new URL(url);
  const isTrusted = trustedDomains.some(domain => urlObj.hostname.includes(domain));

  if (!isTrusted) {
    return {
      isValid: false,
      url: getPlaceholder(type),
      error: 'Untrusted domain',
    };
  }

  // STRICT: For known titles, validate against known correct artwork
  if (title && KNOWN_ARTWORK[title]) {
    const knownArtwork = KNOWN_ARTWORK[title];
    const expectedUrl = type === 'poster' ? knownArtwork.poster : knownArtwork.backdrop;
    
    if (url !== expectedUrl) {
      console.error(`STRICT: Artwork mismatch for "${title}": Expected ${expectedUrl}, got ${url}`);
      // Always use the correct URL for known titles
      return {
        isValid: false,
        url: expectedUrl,
        error: 'Artwork mismatch - using correct artwork',
      };
    }
  }

  // Check if URL matches expected format (soft warning)
  if (type === 'poster' && !url.includes('poster') && !url.includes('capsule')) {
    console.warn(`Poster URL may not be a poster: ${url}`);
  }

  if (type === 'backdrop' && !url.includes('backdrop') && !url.includes('header') && !url.includes('banner')) {
    console.warn(`Backdrop URL may not be a backdrop: ${url}`);
  }

  return {
    isValid: true,
    url,
  };
}

/**
 * Get placeholder URL for invalid artwork
 */
function getPlaceholder(type: 'poster' | 'backdrop'): string {
  if (type === 'poster') {
    return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="300" height="450" viewBox="0 0 300 450"%3E%3Crect fill="%231a1a2a" width="300" height="450"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23666" font-size="14" font-family="sans-serif"%3ENo Artwork%3C/text%3E%3C/svg%3E';
  }
  return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720"%3E%3Crect fill="%231a1a2a" width="1280" height="720"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23666" font-size="24" font-family="sans-serif"%3ENo Artwork%3C/text%3E%3C/svg%3E';
}

/**
 * Validate media item artwork with strict title matching
 */
export function validateMediaArtwork(
  poster: string,
  backdrop: string,
  title: string
): {
  poster: ArtworkValidationResult;
  backdrop: ArtworkValidationResult;
} {
  const posterValidation = validateArtwork(poster, 'poster', title);
  const backdropValidation = validateArtwork(backdrop, 'backdrop', title);

  // Log validation errors
  if (!posterValidation.isValid) {
    console.error(`STRICT VALIDATION: Invalid poster for "${title}": ${posterValidation.error}`);
  }

  if (!backdropValidation.isValid) {
    console.error(`STRICT VALIDATION: Invalid backdrop for "${title}": ${backdropValidation.error}`);
  }

  return {
    poster: posterValidation,
    backdrop: backdropValidation,
  };
}
