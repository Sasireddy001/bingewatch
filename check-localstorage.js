const https = require('https');
const http = require('http');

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

async function checkLocalStorage() {
  console.log('=== Checking localStorage via JavaScript ===');
  console.log('Fetching http://localhost:3000...');
  
  try {
    const html = await fetchHTML('http://localhost:3000');
    
    // Inject JavaScript to check localStorage
    const jsCode = `
      <script>
        console.log('=== LOCALSTORAGE CHECK ===');
        const mediaStorage = localStorage.getItem('media-storage');
        if (mediaStorage) {
          const parsed = JSON.parse(mediaStorage);
          console.log('Version:', parsed.version);
          console.log('Items:', parsed.state?.items?.length || 0);
          parsed.state?.items?.forEach(item => {
            console.log('\\n' + item.title + ':');
            console.log('  Poster:', item.poster);
            console.log('  Banner:', item.banner);
          });
        } else {
          console.log('No media-storage found in localStorage');
        }
      </script>
    `;
    
    console.log('\n=== MANUAL CHECK REQUIRED ===');
    console.log('Please open http://localhost:3000 in your browser');
    console.log('Open Developer Tools (F12)');
    console.log('Go to Console tab')
    console.log('Paste this code and press Enter:');
    console.log(`
      const mediaStorage = localStorage.getItem('media-storage');
      if (mediaStorage) {
        const parsed = JSON.parse(mediaStorage);
        console.log('Version:', parsed.version);
        console.log('Items:', parsed.state?.items?.length || 0);
        parsed.state?.items?.forEach(item => {
          console.log('\\n' + item.title + ':');
          console.log('  Poster:', item.poster);
          console.log('  Banner:', item.banner);
        });
      } else {
        console.log('No media-storage found');
      }
    `);
    
  } catch (error) {
    console.error('Error:', error.message);
  }
}

checkLocalStorage();
