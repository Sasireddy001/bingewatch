const fs = require('fs');
const path = require('path');

const mediaStorePath = path.join(__dirname, 'src', 'store', 'mediaStore.ts');
const tmdbDataPath = path.join(__dirname, 'tmdb-data.json');

// Read TMDB data
const tmdbData = JSON.parse(fs.readFileSync(tmdbDataPath, 'utf8'));

// Read current mediaStore
let mediaStoreContent = fs.readFileSync(mediaStorePath, 'utf8');

// Items to keep (existing items with real data)
const itemsToKeep = [
  'music-1', 'music-2', 'music-3', 'music-4', 'music-5', 'music-6', 'music-7', 'music-8', 'music-9',
  'games-1', 'games-2', 'games-3', 'games-4', 'games-5', 'games-6',
  'series-1', 'series-2', 'series-3'
];

// Find the showcaseItems array start and end
const showcaseStart = mediaStoreContent.indexOf('const showcaseItems: MediaItem[] = [');
const showcaseEnd = mediaStoreContent.indexOf('].map(item => {');

if (showcaseStart === -1 || showcaseEnd === -1) {
  console.error('Could not find showcaseItems array in mediaStore.ts');
  process.exit(1);
}

// Extract the items to keep
const beforeArray = mediaStoreContent.substring(0, showcaseStart + 'const showcaseItems: MediaItem[] = ['.length);
const afterArray = mediaStoreContent.substring(showcaseEnd);

// Remove trailing comma from the last kept item
if (existingItems.length > 0) {
  const lastItem = existingItems[existingItems.length - 1];
  if (lastItem.trim().endsWith(',')) {
    existingItems[existingItems.length - 1] = lastItem.trim().slice(0, -1);
  }
}

// Parse existing items to find ones to keep
const existingItems = [];
let inArray = false;
let currentItem = '';
let braceCount = 0;

for (let i = showcaseStart; i < mediaStoreContent.length; i++) {
  const char = mediaStoreContent[i];
  
  if (char === '[' && !inArray) {
    inArray = true;
    currentItem += char;
  } else if (inArray) {
    currentItem += char;
    if (char === '{') braceCount++;
    if (char === '}') braceCount--;
    
    if (braceCount === 0 && char === '}') {
      // Check if this item should be kept
      if (itemsToKeep.some(id => currentItem.includes(`id: '${id}'`))) {
        existingItems.push(currentItem);
      }
      currentItem = '';
    }
  }
}

// Generate new items from TMDB data
function generateItem(item, type) {
  const fields = {
    id: item.id,
    title: item.title,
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
    tags: item.tags || [],
    collections: item.collections || [],
    watchHistory: item.watchHistory || [],
    createdAt: item.createdAt ? `new Date('${item.createdAt}')` : 'new Date()',
    updatedAt: item.updatedAt ? `new Date('${item.updatedAt}')` : 'new Date()',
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
  itemStr += '  },';
  return itemStr;
}

// Generate all items
let newItems = [];

// Add existing items to keep
newItems.push(...existingItems);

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

// Build new mediaStore content
// Remove trailing comma from the last item
if (newItems.length > 0) {
  const lastItem = newItems[newItems.length - 1];
  if (lastItem.trim().endsWith(',')) {
    newItems[newItems.length - 1] = lastItem.trim().slice(0, -1);
  }
}
const newContent = beforeArray + '\n' + newItems.join('\n') + '\n' + afterArray;

// Write back
fs.writeFileSync(mediaStorePath, newContent, 'utf8');

console.log('Successfully imported TMDB data into mediaStore.ts');
console.log(`- Kept ${existingItems.length} existing items`);
console.log(`- Added ${tmdbData.series.length} series`);
console.log(`- Added ${tmdbData.anime.length} anime`);
console.log(`- Added ${tmdbData.movies.length} movies`);
console.log(`Total items: ${newItems.length}`);
