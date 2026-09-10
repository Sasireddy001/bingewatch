// Test Supabase storage configuration
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://gkvidlpyickofzkuynib.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdrdmlkbHB5aWNrb2Z6a3V5bmliIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg5NzI4NjUsImV4cCI6MjEwNDU0ODg2NX0.Dcx99-hlbeFNVHl3rWizMw26FcAITZoGsnaBpQkvI1o';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testSupabase() {
  console.log('Testing Supabase Storage...');
  console.log('URL:', supabaseUrl);
  
  // Test 1: List buckets
  console.log('\n1. Listing buckets...');
  const { data: buckets, error: bucketsError } = await supabase.storage.listBuckets();
  if (bucketsError) {
    console.error('Error listing buckets:', bucketsError);
  } else {
    console.log('Buckets:', buckets);
  }
  
  // Test 2: Check if audio-files bucket exists
  console.log('\n2. Checking audio-files bucket...');
  const bucketExists = buckets?.some(b => b.name === 'audio-files');
  console.log('audio-files bucket exists:', bucketExists);
  
  // Test 3: Try to list files in audio-files bucket
  console.log('\n3. Listing files in audio-files bucket...');
  const { data: files, error: filesError } = await supabase.storage
    .from('audio-files')
    .list('audio', { limit: 10 });
  
  if (filesError) {
    console.error('Error listing files:', filesError);
  } else {
    console.log('Files in audio/audio:', files);
  }
}

testSupabase().catch(console.error);
