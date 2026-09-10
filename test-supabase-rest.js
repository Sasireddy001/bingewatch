// Test Supabase storage using REST API
const supabaseUrl = 'https://gkvidlpyickofzkuynib.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdrdmlkbHB5aWNrb2Z6a3V5bmliIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg5NzI4NjUsImV4cCI6MjEwNDU0ODg2NX0.Dcx99-hlbeFNVHl3rWizMw26FcAITZoGsnaBpQkvI1o';

async function testSupabase() {
  console.log('Testing Supabase Storage via REST API...');
  console.log('URL:', supabaseUrl);
  
  // Test 1: List buckets
  console.log('\n1. Listing buckets...');
  try {
    const response = await fetch(`${supabaseUrl}/storage/v1/bucket`, {
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`
      }
    });
    const data = await response.json();
    console.log('Buckets response:', response.status, data);
  } catch (error) {
    console.error('Error listing buckets:', error);
  }
  
  // Test 2: Check audio-files bucket
  console.log('\n2. Checking audio-files bucket...');
  try {
    const response = await fetch(`${supabaseUrl}/storage/v1/bucket/audio-files`, {
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`
      }
    });
    const data = await response.json();
    console.log('audio-files bucket response:', response.status, data);
  } catch (error) {
    console.error('Error checking audio-files bucket:', error);
  }
  
  // Test 3: List files in audio-files bucket
  console.log('\n3. Listing files in audio-files bucket...');
  try {
    const response = await fetch(`${supabaseUrl}/storage/v1/bucket/audio-files/object/list?prefix=audio&limit=10`, {
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`
      }
    });
    const data = await response.json();
    console.log('Files response:', response.status, data);
  } catch (error) {
    console.error('Error listing files:', error);
  }
}

testSupabase().catch(console.error);
