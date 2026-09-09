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
  'Cinnamon Girl': {
    poster: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="300" height="450" viewBox="0 0 300 450"%3E%3Crect fill="%231a1a2a" width="300" height="450"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23666" font-size="14" font-family="sans-serif"%3EMusic Artwork%3C/text%3E%3C/svg%3E',
    backdrop: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720"%3E%3Crect fill="%231a1a2a" width="1280" height="720"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23666" font-size="24" font-family="sans-serif"%3EMusic Artwork%3C/text%3E%3C/svg%3E',
  },
  'Young & Beautiful': {
    poster: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="300" height="450" viewBox="0 0 300 450"%3E%3Crect fill="%231a1a2a" width="300" height="450"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23666" font-size="14" font-family="sans-serif"%3EMusic Artwork%3C/text%3E%3C/svg%3E',
    backdrop: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720"%3E%3Crect fill="%231a1a2a" width="1280" height="720"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23666" font-size="24" font-family="sans-serif"%3EMusic Artwork%3C/text%3E%3C/svg%3E',
  },
  'High by the Beach': {
    poster: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="300" height="450" viewBox="0 0 300 450"%3E%3Crect fill="%231a1a2a" width="300" height="450"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23666" font-size="14" font-family="sans-serif"%3EMusic Artwork%3C/text%3E%3C/svg%3E',
    backdrop: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720"%3E%3Crect fill="%231a1a2a" width="1280" height="720"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23666" font-size="24" font-family="sans-serif"%3EMusic Artwork%3C/text%3E%3C/svg%3E',
  },
  'Summertime Sadness': {
    poster: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="300" height="450" viewBox="0 0 300 450"%3E%3Crect fill="%231a1a2a" width="300" height="450"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23666" font-size="14" font-family="sans-serif"%3EMusic Artwork%3C/text%3E%3C/svg%3E',
    backdrop: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720"%3E%3Crect fill="%231a1a2a" width="1280" height="720"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23666" font-size="24" font-family="sans-serif"%3EMusic Artwork%3C/text%3E%3C/svg%3E',
  },
  'Dark Paradise': {
    poster: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="300" height="450" viewBox="0 0 300 450"%3E%3Crect fill="%231a1a2a" width="300" height="450"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23666" font-size="14" font-family="sans-serif"%3EMusic Artwork%3C/text%3E%3C/svg%3E',
    backdrop: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720"%3E%3Crect fill="%231a1a2a" width="1280" height="720"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23666" font-size="24" font-family="sans-serif"%3EMusic Artwork%3C/text%3E%3C/svg%3E',
  },
  'Brooklyn Baby': {
    poster: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="300" height="450" viewBox="0 0 300 450"%3E%3Crect fill="%231a1a2a" width="300" height="450"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23666" font-size="14" font-family="sans-serif"%3EMusic Artwork%3C/text%3E%3C/svg%3E',
    backdrop: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720"%3E%3Crect fill="%231a1a2a" width="1280" height="720"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23666" font-size="24" font-family="sans-serif"%3EMusic Artwork%3C/text%3E%3C/svg%3E',
  },
  'Chemtrails Over the Country Club': {
    poster: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="300" height="450" viewBox="0 0 300 450"%3E%3Crect fill="%231a1a2a" width="300" height="450"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23666" font-size="14" font-family="sans-serif"%3EMusic Artwork%3C/text%3E%3C/svg%3E',
    backdrop: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720"%3E%3Crect fill="%231a1a2a" width="1280" height="720"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23666" font-size="24" font-family="sans-serif"%3EMusic Artwork%3C/text%3E%3C/svg%3E',
  },
  'Dragon City': {
    poster: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="300" height="450" viewBox="0 0 300 450"%3E%3Crect fill="%231a1a2a" width="300" height="450"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23666" font-size="14" font-family="sans-serif"%3EGame Artwork%3C/text%3E%3C/svg%3E',
    backdrop: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720"%3E%3Crect fill="%231a1a2a" width="1280" height="720"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23666" font-size="24" font-family="sans-serif"%3EGame Artwork%3C/text%3E%3C/svg%3E',
  },
  'Clash Royale': {
    poster: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="300" height="450" viewBox="0 0 300 450"%3E%3Crect fill="%231a1a2a" width="300" height="450"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23666" font-size="14" font-family="sans-serif"%3EGame Artwork%3C/text%3E%3C/svg%3E',
    backdrop: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720"%3E%3Crect fill="%231a1a2a" width="1280" height="720"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23666" font-size="24" font-family="sans-serif"%3EGame Artwork%3C/text%3E%3C/svg%3E',
  },
  'Free Fire': {
    poster: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="300" height="450" viewBox="0 0 300 450"%3E%3Crect fill="%231a1a2a" width="300" height="450"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23666" font-size="14" font-family="sans-serif"%3EGame Artwork%3C/text%3E%3C/svg%3E',
    backdrop: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720"%3E%3Crect fill="%231a1a2a" width="1280" height="720"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23666" font-size="24" font-family="sans-serif"%3EGame Artwork%3C/text%3E%3C/svg%3E',
  },
  'Shape of You': {
    poster: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="300" height="450" viewBox="0 0 300 450"%3E%3Crect fill="%231a1a2a" width="300" height="450"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23666" font-size="14" font-family="sans-serif"%3EMusic Artwork%3C/text%3E%3C/svg%3E',
    backdrop: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720"%3E%3Crect fill="%231a1a2a" width="1280" height="720"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23666" font-size="24" font-family="sans-serif"%3EMusic Artwork%3C/text%3E%3C/svg%3E',
  },
  'Perfect': {
    poster: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="300" height="450" viewBox="0 0 300 450"%3E%3Crect fill="%231a1a2a" width="300" height="450"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23666" font-size="14" font-family="sans-serif"%3EMusic Artwork%3C/text%3E%3C/svg%3E',
    backdrop: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720"%3E%3Crect fill="%231a1a2a" width="1280" height="720"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23666" font-size="24" font-family="sans-serif"%3EMusic Artwork%3C/text%3E%3C/svg%3E',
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
    // Allow data URIs (SVG placeholders) - skip all other checks
    if (url.startsWith('data:')) {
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
    'static.wikia.nocookie.net',
    'dl.dir.freefiremobile.com',
    'via.placeholder.com',
    'placeholder.com',
    'i.imgur.com',
    'localhost',
  ];

  const urlObj = new URL(url);
  const isTrusted = trustedDomains.some(domain => urlObj.hostname.includes(domain));

  // Allow placeholder URLs
  if (url.includes('placeholder')) {
    return {
      isValid: true,
      url,
    };
  }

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
