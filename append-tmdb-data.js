const fs = require('fs');
const path = require('path');

const mediaStorePath = path.join(__dirname, 'src', 'store', 'mediaStore.ts');
const tmdbDataPath = path.join(__dirname, 'tmdb-data.json');

// Read TMDB data
const tmdbData = JSON.parse(fs.readFileSync(tmdbDataPath, 'utf8'));

// Read current mediaStore
let mediaStoreContent = fs.readFileSync(mediaStorePath, 'utf8');

// Find the end of the showcaseItems array
const arrayEnd = mediaStoreContent.indexOf('].map(item => {');

if (arrayEnd === -1) {
  console.error('Could not find showcaseItems array end in mediaStore.ts');
  process.exit(1);
}

// Generate new items from TMDB data
function generateItem(item, type) {
  const fields = {
    id: item.id,
    title: item.title,
    type: type, // This is critical for category filtering
    category: item.genres?.[0] || 'General', // Use first genre as category
    description: item.description,
    poster: item.poster,
    banner: item.banner,
    releaseYear: item.releaseYear,
    status: item.status || 'completed',
    personalRating: item.personalRating || 0,
    personalReview: item.personalReview || '',
    whyItMattered: item.whyItMattered || '',
    isFavorite: item.isFavorite || false,
    language: item.language || 'English',
    genres: item.genres || [],
    tags: item.tags || [],
    collections: item.collections || [],
    watchHistory: item.watchHistory || [],
    createdAt: 'new Date()',
    updatedAt: 'new Date()',
  };

  // Type-specific fields
  if (type === 'series') {
    fields.networkImage = item.networkImage || '';
    fields.providerMetadata = item.providerMetadata || { episodes: 0, seasons: 0 };
  } else if (type === 'anime') {
    fields.studioImage = item.studioImage || '';
    fields.providerMetadata = item.providerMetadata || { episodes: 0, seasons: 0 };
  } else if (type === 'movie') {
    fields.directorImage = item.directorImage || '';
    fields.runtime = item.runtime || 0;
  }

  // Generate the item string
  let itemStr = '  {\n';
  for (const [key, value] of Object.entries(fields)) {
    if (typeof value === 'string') {
      // Escape apostrophes and backslashes in strings
      const escapedValue = value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
      itemStr += `    ${key}: '${escapedValue}',\n`;
    } else if (typeof value === 'number') {
      itemStr += `    ${key}: ${value},\n`;
    } else if (typeof value === 'boolean') {
      itemStr += `    ${key}: ${value},\n`;
    } else if (Array.isArray(value)) {
      itemStr += `    ${key}: ${JSON.stringify(value)},\n`;
    } else if (typeof value === 'object') {
      itemStr += `    ${key}: ${JSON.stringify(value)},\n`;
    }
  }
  itemStr += '  }';
  return itemStr;
}

// Generate all new items
let newItems = [];

// Add TMDB series
tmdbData.series.forEach(item => {
  newItems.push(generateItem(item, 'series'));
});

// Add TMDB anime
tmdbData.anime.forEach(item => {
  newItems.push(generateItem(item, 'anime'));
});

// Add TMDB movies
tmdbData.movies.forEach(item => {
  newItems.push(generateItem(item, 'movie'));
});

// Build the insertion string
const beforeArray = mediaStoreContent.substring(0, arrayEnd);
const afterArray = mediaStoreContent.substring(arrayEnd);

// Check if array is empty (has only opening bracket)
const isEmpty = beforeArray.trim().endsWith('[');

let insertionString;
if (isEmpty) {
  // Array is empty, just add items
  insertionString = '\n' + newItems.map((item, index) => {
    if (index === newItems.length - 1) {
      return item;
    }
    return item + ',';
  }).join('\n');
} else {
  // Array has items, add comma before new items
  insertionString = ',\n' + newItems.map((item, index) => {
    if (index === newItems.length - 1) {
      return item;
    }
    return item + ',';
  }).join('\n');
}

const newContent = beforeArray + insertionString + '\n' + afterArray;

// Write back
fs.writeFileSync(mediaStorePath, newContent, 'utf8');

console.log('Successfully appended TMDB data to mediaStore.ts');
console.log(`- Added ${tmdbData.series.length} series`);
console.log(`- Added ${tmdbData.anime.length} anime`);
console.log(`- Added ${tmdbData.movies.length} movies`);
console.log(`Total new items: ${newItems.length}`);
