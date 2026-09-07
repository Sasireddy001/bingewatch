/**
 * Artwork Validation Layer
 * Validates posters and backdrops before rendering
 * If validation fails, returns placeholder
 */

export interface ArtworkValidationResult {
  isValid: boolean;
  url: string;
  error?: string;
}

/**
 * Validate artwork URL
 * Rules:
 * 1. Must be a valid URL
 * 2. Must be from trusted sources (TMDB, Jikan, RAWG, etc.)
 * 3. Must not be empty
 * 4. Must match the expected format
 */
export function validateArtwork(url: string, type: 'poster' | 'backdrop'): ArtworkValidationResult {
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
    new URL(url);
  } catch {
    return {
      isValid: false,
      url: getPlaceholder(type),
      error: 'Invalid URL',
    };
  }

  // Check if URL is from trusted source
  const trustedDomains = [
    'image.tmdb.org',
    'cdn.cloudflare.steamstatic.com',
    'play-lh.googleusercontent.com',
    'raw.githubusercontent.com',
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

  // Check if URL matches expected format
  if (type === 'poster' && !url.includes('poster') && !url.includes('capsule')) {
    // This is a soft warning, not a hard error
    console.warn(`Poster URL may not be a poster: ${url}`);
  }

  if (type === 'backdrop' && !url.includes('backdrop') && !url.includes('header') && !url.includes('banner')) {
    // This is a soft warning, not a hard error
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
    return '/images/poster-placeholder.svg';
  }
  return '/images/backdrop-placeholder.svg';
}

/**
 * Validate media item artwork
 */
export function validateMediaArtwork(
  poster: string,
  backdrop: string,
  title: string
): {
  poster: ArtworkValidationResult;
  backdrop: ArtworkValidationResult;
} {
  const posterValidation = validateArtwork(poster, 'poster');
  const backdropValidation = validateArtwork(backdrop, 'backdrop');

  // Log validation errors
  if (!posterValidation.isValid) {
    console.error(`Invalid poster for "${title}": ${posterValidation.error}`);
  }

  if (!backdropValidation.isValid) {
    console.error(`Invalid backdrop for "${title}": ${backdropValidation.error}`);
  }

  return {
    poster: posterValidation,
    backdrop: backdropValidation,
  };
}
