const fs = require('fs');
const path = require('path');

const mediaStorePath = path.join(__dirname, 'src', 'store', 'mediaStore.ts');
const tmdbDataPath = path.join(__dirname, 'tmdb-data.json');

// Read TMDB data
const tmdbData = JSON.parse(fs.readFileSync(tmdbDataPath, 'utf8'));

// Read current mediaStore
let mediaStoreContent = fs.readFileSync(mediaStorePath, 'utf8');

// Keep ALL existing items
const itemsToKeep = []; // Empty list means keep everything

// Find the showcaseItems array
const arrayStart = mediaStoreContent.indexOf('const showcaseItems: MediaItem[] = [');
const arrayEnd = mediaStoreContent.indexOf('].map(item => {');

if (arrayStart === -1 || arrayEnd === -1) {
  console.error('Could not find showcaseItems array in mediaStore.ts');
  process.exit(1);
}

// Extract existing items to keep
const beforeArray = mediaStoreContent.substring(0, arrayStart + 'const showcaseItems: MediaItem[] = ['.length);
const afterArray = mediaStoreContent.substring(arrayEnd);

// Parse existing items
const existingItems = [];
let inArray = false;
let currentItem = '';
let braceCount = 0;

for (let i = arrayStart; i < mediaStoreContent.length; i++) {
  const char = mediaStoreContent[i];
  
  if (char === '[' && !inArray) {
    inArray = true;
    currentItem += char;
  } else if (inArray) {
    currentItem += char;
    if (char === '{') braceCount++;
    if (char === '}') braceCount--;
    
    if (braceCount === 0 && char === '}') {
      // Keep all items if itemsToKeep is empty, otherwise filter
      if (itemsToKeep.length === 0 || itemsToKeep.some(id => currentItem.includes(`id: '${id}'`))) {
        existingItems.push(currentItem.trim());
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
  itemStr += '  }';
  return itemStr;
}

// Generate all items
let newItems = [];

// Extract existing item IDs to avoid duplicates
const existingIds = new Set();
existingItems.forEach(item => {
  const idMatch = item.match(/id:\s*'([^']+)'/);
  if (idMatch) {
    existingIds.add(idMatch[1]);
  }
});

// Add existing items to keep
existingItems.forEach(item => {
  // Remove trailing comma if present
  if (item.endsWith(',')) {
    newItems.push(item.slice(0, -1));
  } else {
    newItems.push(item);
  }
});

// Add comma after last existing item if there are new items to add
const hasNewItems = tmdbData.series.some(item => !existingIds.has(item.id)) ||
                     tmdbData.anime.some(item => !existingIds.has(item.id)) ||
                     tmdbData.movies.some(item => !existingIds.has(item.id));

if (existingItems.length > 0 && hasNewItems) {
  newItems[newItems.length - 1] = newItems[newItems.length - 1] + ',';
}

// Add TMDB series (skip if ID already exists)
tmdbData.series.forEach(item => {
  if (!existingIds.has(item.id)) {
    newItems.push(generateItem(item, 'series'));
  }
});

// Add TMDB anime (skip if ID already exists)
tmdbData.anime.forEach(item => {
  if (!existingIds.has(item.id)) {
    newItems.push(generateItem(item, 'anime'));
  }
});

// Add TMDB movies (skip if ID already exists)
tmdbData.movies.forEach(item => {
  if (!existingIds.has(item.id)) {
    newItems.push(generateItem(item, 'movie'));
  }
});

// Build new mediaStore content with proper commas
const itemsWithCommas = newItems.map((item, index) => {
  if (index === newItems.length - 1) {
    return item; // No comma on last item
  }
  return item + ',';
});

const newContent = beforeArray + '\n' + itemsWithCommas.join('\n') + '\n' + afterArray;

// Write back
fs.writeFileSync(mediaStorePath, newContent, 'utf8');

console.log('Successfully imported TMDB data into mediaStore.ts');
console.log(`- Kept ${existingItems.length} existing items`);
console.log(`- Added ${tmdbData.series.length} series`);
console.log(`- Added ${tmdbData.anime.length} anime`);
console.log(`- Added ${tmdbData.movies.length} movies`);
console.log(`Total items: ${newItems.length}`);
