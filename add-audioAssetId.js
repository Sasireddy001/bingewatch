// Add audioAssetId to all music items
const fs = require('fs');

let content = fs.readFileSync('src/store/mediaStore.ts', 'utf8');

// Find all music items and add audioAssetId field
const musicPattern = /id: 'music-(\d+)',[\s\S]*?type: 'music'/g;
let match;
let modified = false;

while ((match = musicPattern.exec(content)) !== null) {
  const id = match[1];
  const itemStart = content.indexOf(`id: 'music-${id}'`);
  const itemEnd = content.indexOf('},', itemStart) + 2;
  const itemContent = content.substring(itemStart, itemEnd);

  // Check if audioAssetId already exists
  if (!itemContent.includes('audioAssetId')) {
    // Add audioAssetId before watchHistory
    const modifiedItem = itemContent.replace(
      /(watchHistory: \[\],)/,
      `audioAssetId: undefined,\n    $1`
    );
    content = content.replace(itemContent, modifiedItem);
    modified = true;
  }
}

if (modified) {
  fs.writeFileSync('src/store/mediaStore.ts', content);
  console.log('Added audioAssetId to all music items');
} else {
  console.log('All music items already have audioAssetId');
}
