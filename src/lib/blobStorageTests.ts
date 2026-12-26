/**
 * Blob Storage Verification Tests
 * 
 * Run these tests to verify Vercel Blob operations are working correctly.
 * These tests require BLOB_STORE_ID and BLOB_READ_WRITE_TOKEN to be configured.
 * 
 * IMPORTANT: Tests use isolated test prefix (test/) to avoid overwriting production data.
 */

import { put, list, del } from '@vercel/blob';

const config = {
  storeId: process.env.BLOB_STORE_ID || '',
  token: process.env.BLOB_READ_WRITE_TOKEN || '',
};

interface TestResult {
  name: string;
  passed: boolean;
  error?: string;
  duration: number;
}

const results: TestResult[] = [];

function logResult(name: string, passed: boolean, duration: number, error?: string) {
  results.push({ name, passed, error, duration });
  const status = passed ? '✅ PASS' : '❌ FAIL';
  console.log(`${status} ${name} (${duration}ms)`);
  if (error) {
    console.log(`   Error: ${error}`);
  }
}

export async function runBlobStorageTests(): Promise<TestResult[]> {
  console.log('=== Blob Storage Verification Tests ===\n');
  
  const startTime = Date.now();
  const TEST_PREFIX = 'test/';
  
  // Test 1: Configuration Check
  {
    const start = Date.now();
    try {
      const configured = !!(config.storeId && config.token);
      logResult('Configuration Check', configured, Date.now() - start, configured ? '' : 'Blob not configured');
      if (!configured) {
        console.log('\n⚠️  Blob storage is not configured. Tests cannot proceed.');
        return results;
      }
    } catch (error) {
      logResult('Configuration Check', false, Date.now() - start, String(error));
    }
  }
  
  // Test 2: Create Item
  const testItemId = `test-item-${Date.now()}`;
  const testItem = {
    id: testItemId,
    title: 'Test Movie',
    description: 'Test description',
    type: 'movie',
    category: 'Movies',
    genres: ['Drama', 'Action'],
    poster: 'https://example.com/poster.jpg',
    banner: 'https://example.com/banner.jpg',
    releaseYear: 2024,
    status: 'completed',
    personalRating: 9.5,
    personalReview: 'Test review',
    whyItMattered: 'Test reason',
    isFavorite: false,
    language: 'English',
    runtime: 120,
    tags: ['test'],
    collections: [],
    watchHistory: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  {
    const start = Date.now();
    try {
      const key = `${TEST_PREFIX}${testItemId}.json`;
      const content = JSON.stringify(testItem);
      const blob = new Blob([content], { type: 'application/json' });
      
      await put(key, blob, {
        access: 'public',
        addRandomSuffix: false,
      });
      
      logResult('Create Item', true, Date.now() - start);
    } catch (error) {
      logResult('Create Item', false, Date.now() - start, String(error));
    }
  }
  
  // Test 3: Read Item
  {
    const start = Date.now();
    try {
      const key = `${TEST_PREFIX}${testItemId}.json`;
      const response = await fetch(`https://${config.storeId}.public.blob.vercel-storage.com/${key}`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch: ${response.status}`);
      }
      
      const data = await response.json();
      const passed = data.title === 'Test Movie';
      logResult('Read Item', passed, Date.now() - start, passed ? '' : 'Title mismatch');
    } catch (error) {
      logResult('Read Item', false, Date.now() - start, String(error));
    }
  }
  
  // Test 4: Update Item
  {
    const start = Date.now();
    try {
      const updatedItem = { ...testItem, personalRating: 8.5 };
      const key = `${TEST_PREFIX}${testItemId}.json`;
      const content = JSON.stringify(updatedItem);
      const blob = new Blob([content], { type: 'application/json' });
      
      await put(key, blob, {
        access: 'public',
        addRandomSuffix: false,
      });
      
      const response = await fetch(`https://${config.storeId}.public.blob.vercel-storage.com/${key}`);
      const data = await response.json();
      const passed = data.personalRating === 8.5;
      logResult('Update Item', passed, Date.now() - start, passed ? '' : 'Update not persisted');
    } catch (error) {
      logResult('Update Item', false, Date.now() - start, String(error));
    }
  }
  
  // Test 5: List Items
  {
    const start = Date.now();
    try {
      const { blobs } = await list({ prefix: TEST_PREFIX });
      const passed = blobs.length > 0;
      logResult('List Items', passed, Date.now() - start, passed ? `Found ${blobs.length} items` : 'No items found');
    } catch (error) {
      logResult('List Items', false, Date.now() - start, String(error));
    }
  }
  
  // Test 6: Create Override
  {
    const start = Date.now();
    try {
      const overrideData = {
        id: 'showcase-1',
        overrides: { personalRating: 9.9 },
        updatedAt: new Date().toISOString(),
        _version: Date.now(),
      };
      const key = `${TEST_PREFIX}override-showcase-1.json`;
      const content = JSON.stringify(overrideData);
      const blob = new Blob([content], { type: 'application/json' });
      
      await put(key, blob, {
        access: 'public',
        addRandomSuffix: false,
      });
      
      logResult('Create Override', true, Date.now() - start);
    } catch (error) {
      logResult('Create Override', false, Date.now() - start, String(error));
    }
  }
  
  // Test 7: List Overrides
  {
    const start = Date.now();
    try {
      const { blobs } = await list({ prefix: `${TEST_PREFIX}override-` });
      const passed = blobs.length > 0;
      logResult('List Overrides', passed, Date.now() - start, passed ? `Found ${blobs.length} overrides` : 'No overrides found');
    } catch (error) {
      logResult('List Overrides', false, Date.now() - start, String(error));
    }
  }
  
  // Test 8: Delete Override
  {
    const start = Date.now();
    try {
      const key = `${TEST_PREFIX}override-showcase-1.json`;
      await del(key);
      
      const response = await fetch(`https://${config.storeId}.public.blob.vercel-storage.com/${key}`);
      const passed = response.status === 404;
      logResult('Delete Override', passed, Date.now() - start, passed ? 'Override deleted' : 'Override still exists');
    } catch (error) {
      logResult('Delete Override', false, Date.now() - start, String(error));
    }
  }
  
  // Test 9: Create Collection
  {
    const start = Date.now();
    try {
      const testCollection = {
        id: 'test-collection',
        name: 'Test Collection',
        description: 'Test description',
        color: '#10b981',
        icon: '📁',
        createdAt: new Date().toISOString(),
        _version: Date.now(),
      };
      const key = `${TEST_PREFIX}collection-test-collection.json`;
      const content = JSON.stringify(testCollection);
      const blob = new Blob([content], { type: 'application/json' });
      
      await put(key, blob, {
        access: 'public',
        addRandomSuffix: false,
      });
      
      const response = await fetch(`https://${config.storeId}.public.blob.vercel-storage.com/${key}`);
      const data = await response.json();
      const passed = data.name === 'Test Collection';
      logResult('Create Collection', passed, Date.now() - start, passed ? '' : 'Collection not created');
    } catch (error) {
      logResult('Create Collection', false, Date.now() - start, String(error));
    }
  }
  
  // Test 10: List Collections
  {
    const start = Date.now();
    try {
      const { blobs } = await list({ prefix: `${TEST_PREFIX}collection-` });
      const passed = blobs.length > 0;
      logResult('List Collections', passed, Date.now() - start, passed ? `Found ${blobs.length} collections` : 'No collections found');
    } catch (error) {
      logResult('List Collections', false, Date.now() - start, String(error));
    }
  }
  
  // Test 11: Delete Collection
  {
    const start = Date.now();
    try {
      const key = `${TEST_PREFIX}collection-test-collection.json`;
      await del(key);
      
      const response = await fetch(`https://${config.storeId}.public.blob.vercel-storage.com/${key}`);
      const passed = response.status === 404;
      logResult('Delete Collection', passed, Date.now() - start, passed ? 'Collection deleted' : 'Collection still exists');
    } catch (error) {
      logResult('Delete Collection', false, Date.now() - start, String(error));
    }
  }
  
  // Test 12: Create Deletion (Private)
  {
    const start = Date.now();
    try {
      const deletionData = {
        id: testItemId,
        originalData: testItem,
        deletedAt: new Date().toISOString(),
        deletedBy: 'test-user',
        deletionReason: 'test reason',
      };
      const key = `${TEST_PREFIX}deletion-${testItemId}.json`;
      const content = JSON.stringify(deletionData);
      const blob = new Blob([content], { type: 'application/json' });
      
      await put(key, blob, {
        access: 'private',
        addRandomSuffix: false,
      });
      
      logResult('Create Deletion (Private)', true, Date.now() - start);
    } catch (error) {
      logResult('Create Deletion (Private)', false, Date.now() - start, String(error));
    }
  }
  
  // Test 13: Restore Item
  {
    const start = Date.now();
    try {
      const key = `${TEST_PREFIX}deletion-${testItemId}.json`;
      await del(key);
      
      logResult('Restore Item', true, Date.now() - start);
    } catch (error) {
      logResult('Restore Item', false, Date.now() - start, String(error));
    }
  }
  
  // Test 14: Final Cleanup
  {
    const start = Date.now();
    try {
      const key = `${TEST_PREFIX}${testItemId}.json`;
      await del(key);
      
      const response = await fetch(`https://${config.storeId}.public.blob.vercel-storage.com/${key}`);
      const passed = response.status === 404;
      logResult('Final Cleanup', passed, Date.now() - start, passed ? 'Test data cleaned' : 'Test data remains');
    } catch (error) {
      logResult('Final Cleanup', false, Date.now() - start, String(error));
    }
  }
  
  const totalDuration = Date.now() - startTime;
  const passedCount = results.filter(r => r.passed).length;
  const totalCount = results.length;
  
  console.log('\n=== Test Summary ===');
  console.log(`Total: ${passedCount}/${totalCount} tests passed`);
  console.log(`Total Duration: ${totalDuration}ms`);
  
  return results;
}
