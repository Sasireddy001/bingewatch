const fs = require('fs');

const content = fs.readFileSync('src/store/mediaStore.ts', 'utf8');
const allBlocks = content.match(/\{[\s\S]*?id: '[^']*'[\s\S]*?\}/g);

console.log('Total item blocks:', allBlocks?.length || 0);

const missing = allBlocks?.filter(block => !block.includes('language:'));
console.log('Items missing language:', missing?.length || 0);

if (missing) {
  console.log('\nItems missing language field:');
  missing.forEach((block, i) => {
    const idMatch = block.match(/id: '([^']+)'/);
    const titleMatch = block.match(/title: '([^']+)'/);
    const typeMatch = block.match(/type: '([^']+)'/);
    console.log(`${i+1}. ID: ${idMatch?.[1]}, Title: ${titleMatch?.[1]}, Type: ${typeMatch?.[1]}`);
  });
}
