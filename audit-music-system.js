// Audit Music System - Phase 1
const fs = require('fs');

const content = fs.readFileSync('src/store/mediaStore.ts', 'utf8');

// Find all music items
const musicItems = [];
const musicPattern = /id: 'music-(\d+)',[\s\S]*?title: '([^']+)',[\s\S]*?type: 'music'/g;
let match;

while ((match = musicPattern.exec(content)) !== null) {
  const id = match[1];
  const title = match[2];

  // Find the audioAssetId for this item
  const itemStart = content.indexOf(`id: 'music-${id}'`);
  const itemEnd = content.indexOf('},', itemStart) + 2;
  const itemContent = content.substring(itemStart, itemEnd);

  const audioAssetMatch = itemContent.match(/audioAssetId: '([^']+)'/);
  const audioAssetId = audioAssetMatch ? audioAssetMatch[1] : null;

  musicItems.push({
    id: `music-${id}`,
    title,
    audioAssetId,
    hasAudio: !!audioAssetId
  });
}

console.log('=== MUSIC SYSTEM AUDIT - PHASE 1 ===\n');
console.log(`Total music items: ${musicItems.length}\n`);

console.log('ITEMS WITH AUDIO:');
musicItems.filter(item => item.hasAudio).forEach(item => {
  console.log(`✓ ${item.title}`);
  console.log(`  ID: ${item.id}`);
  console.log(`  Audio URL: ${item.audioAssetId?.substring(0, 80)}...`);
  console.log('');
});

console.log('\nITEMS WITHOUT AUDIO:');
musicItems.filter(item => !item.hasAudio).forEach(item => {
  console.log(`✗ ${item.title}`);
  console.log(`  ID: ${item.id}`);
  console.log('');
});

console.log(`\nSUMMARY:`);
console.log(`Items with audio: ${musicItems.filter(item => item.hasAudio).length}`);
console.log(`Items without audio: ${musicItems.filter(item => !item.hasAudio).length}`);
