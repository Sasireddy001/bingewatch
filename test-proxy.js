// Test the audio proxy endpoint
const testUrl = 'https://bingewatch-seven.vercel.app/api/audio/audio/music-3-1789029265503.mp3';

console.log('Testing audio proxy URL:', testUrl);
console.log('This should fetch the audio file from Vercel Blob Storage');
console.log('The proxy will authenticate using BLOB_READ_WRITE_TOKEN');
console.log('If this fails, the token is missing or the file path is wrong');
