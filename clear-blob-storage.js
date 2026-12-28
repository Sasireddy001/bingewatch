// Script to clear all blob storage data
// Run with: node clear-blob-storage.js

const { list, del } = require('@vercel/blob');

async function clearAllBlobData() {
  try {
    console.log('🗑️  Starting blob storage cleanup...');

    const token = process.env.NEXT_PUBLIC_BLOB_READ_WRITE_TOKEN || process.env.BLOB_READ_WRITE_TOKEN || '';
    if (!token) {
      console.error('❌ Error: BLOB_READ_WRITE_TOKEN environment variable not set');
      process.exit(1);
    }

    // Get all override blobs
    console.log('📋 Fetching all blobs...');
    const { blobs } = await list({ prefix: 'admin/overrides/', token });
    console.log(`📦 Found ${blobs.length} blobs to delete`);

    if (blobs.length === 0) {
      console.log('✅ No blobs found, storage is already clean');
      return;
    }

    // Delete all blobs
    let deletedCount = 0;
    const deletedPaths = [];

    for (const blob of blobs) {
      try {
        await del([blob.pathname], { token });
        deletedCount++;
        deletedPaths.push(blob.pathname);
        console.log(`✅ Deleted: ${blob.pathname}`);
      } catch (error) {
        console.error(`❌ Failed to delete ${blob.pathname}:`, error.message);
      }
    }

    // Also delete hero items blob
    try {
      const heroBlobs = await list({ prefix: 'admin/hero-items.json', token });
      if (heroBlobs.blobs.length > 0) {
        await del(['admin/hero-items.json'], { token });
        deletedCount++;
        deletedPaths.push('admin/hero-items.json');
        console.log('✅ Deleted: admin/hero-items.json');
      }
    } catch (error) {
      console.log('ℹ️  No hero items blob to delete');
    }

    console.log('\n✨ Cleanup complete!');
    console.log(`📊 Total deleted: ${deletedCount} blobs`);
    console.log(`📝 Deleted paths:`, deletedPaths);

  } catch (error) {
    console.error('❌ Error during cleanup:', error);
    process.exit(1);
  }
}

clearAllBlobData();
