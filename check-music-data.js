// Check music data in localStorage
const fs = require('fs');
const path = require('path');

// Read the .next directory to see if there's any cached data
const nextDir = path.join(__dirname, '.next');
if (fs.existsSync(nextDir)) {
    console.log('.next directory exists');
    
    // Check for any cache files
    const cacheDir = path.join(nextDir, 'cache');
    if (fs.existsSync(cacheDir)) {
        console.log('Cache directory exists');
        const files = fs.readdirSync(cacheDir);
        console.log('Cache files:', files);
    }
}

console.log('This script needs to be run in browser context to check localStorage');
console.log('Please open debug-music.html in the browser after the app loads');