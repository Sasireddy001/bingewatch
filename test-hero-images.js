const https = require('https');
const http = require('http');

// Expected correct image mappings
const EXPECTED_IMAGES = {
  'Fight Club': {
    poster: 'https://image.tmdb.org/t/p/w500/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg',
    banner: 'https://image.tmdb.org/t/p/original/hZkgoQYus5vegHoetLkCJzb17zJ.jpg',
  },
  'Attack on Titan': {
    poster: 'https://image.tmdb.org/t/p/w500/hTP1DtLGFamjfu8WqjnuQdP1n4i.jpg',
    banner: 'https://image.tmdb.org/t/p/original/3T5N0Fg6hE3lE6JHJJPKrjtdI4j.jpg',
  },
  'Game of Thrones': {
    poster: 'https://image.tmdb.org/t/p/w500/1XS1oqL89opfnbLl8WnZY1O1uJx.jpg',
    banner: 'https://image.tmdb.org/t/p/original/suopoADq0k8YZr4dQXcU6pToj6s.jpg',
  },
};

function fetchHTML(url) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;
    protocol.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => resolve(data));
    }).on('error', reject);
  });
}

function extractImageURLs(html) {
  const urls = [];
  
  // Extract all image src attributes
  const imgRegex = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
  let match;
  while ((match = imgRegex.exec(html)) !== null) {
    urls.push(match[1]);
  }
  
  return urls;
}

function validateImages(urls) {
  const issues = [];
  
  console.log('\n=== DETAILED VALIDATION ===');
  
  for (const [title, expected] of Object.entries(EXPECTED_IMAGES)) {
    const hasPoster = urls.some(url => url === expected.poster);
    const hasBanner = urls.some(url => url === expected.banner);
    
    console.log(`${title}:`);
    console.log(`  Poster (${expected.poster}): ${hasPoster ? '✅ FOUND' : '❌ MISSING'}`);
    console.log(`  Banner (${expected.banner}): ${hasBanner ? '✅ FOUND' : '❌ MISSING'}`);
    
    if (!hasPoster) {
      issues.push(`${title}: Missing expected poster ${expected.poster}`);
    }
    
    if (!hasBanner) {
      issues.push(`${title}: Missing expected banner ${expected.banner}`);
    }
  }
  
  // Check for wrong images (Black Panther)
  const blackPantherUrls = urls.filter(url => 
    url.includes('pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg') || 
    url.includes('hZkgoQYus5vegHoetLkCJzb17zJ.jpg')
  );
  
  console.log(`\nBlack Panther images found: ${blackPantherUrls.length}`);
  blackPantherUrls.forEach(url => console.log(`  - ${url}`));
  
  if (blackPantherUrls.length > 0) {
    console.log(`\n✅ Black Panther images are present (this is correct for Fight Club)`);
  }
  
  return issues;
}

async function testHeroImages() {
  console.log('=== Testing Hero Images ===');
  console.log('Fetching http://localhost:3000...');
  
  try {
    const html = await fetchHTML('http://localhost:3000');
    const imageUrls = extractImageURLs(html);
    
    console.log(`Found ${imageUrls.length} image URLs in page`);
    console.log('\nImage URLs found:');
    imageUrls.forEach(url => console.log(`  - ${url}`));
    
    const issues = validateImages(imageUrls);
    
    if (issues.length === 0) {
      console.log('\n✅ All images are correct!');
    } else {
      console.log('\n❌ Issues found:');
      issues.forEach(issue => console.log(`  - ${issue}`));
    }
    
    return issues.length === 0;
  } catch (error) {
    console.error('Error:', error.message);
    return false;
  }
}

// Run test
testHeroImages().then(success => {
  process.exit(success ? 0 : 1);
});
