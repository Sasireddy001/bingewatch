// Debug script to check the actual mediaStore state
const fs = require('fs');

const content = fs.readFileSync('src/store/mediaStore.ts', 'utf8');

// Find music-3 item
const music3Start = content.indexOf("id: 'music-3'");
const music3End = content.indexOf('},', music3Start) + 2;
const music3Item = content.substring(music3Start, music3End);

console.log('=== MUSIC-3 ITEM ===');
console.log(music3Item);
console.log('\n=== HAS audioAssetId? ===');
console.log(music3Item.includes('audioAssetId'));
