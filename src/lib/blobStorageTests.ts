/**
 * Blob Storage Verification Tests
 * 
 * Run these tests to verify Vercel Blob operations are working correctly.
 * These tests require BLOB_STORE_ID and BLOB_READ_WRITE_TOKEN to be configured.
 */

import { 
  storeItem, 
  getItem, 
  listItems, 
  deleteItem,
  storeOverride,
  getOverride,
  listOverrides,
  deleteOverride,
  storeDeletion,
  getDeletion,
  listDeletions,
  restoreItem,
  storeCollection,
  getCollection,
  listCollections,
  deleteCollection,
  isConfigured 
} from '@/lib/blobStorage';
import { MediaItem } from '@/types/media';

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
  
  // Test 1: Configuration Check
  {
    const start = Date.now();
    try {
      const configured = isConfigured();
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
  const testItem: MediaItem = {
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
      await storeItem(testItemId, testItem);
      logResult('Create Item', true, Date.now() - start);
    } catch (error) {
      logResult('Create Item', false, Date.now() - start, String(error));
    }
  }
  
  // Test 3: Read Item
  {
    const start = Date.now();
    try {
      const retrieved = await getItem(testItemId);
      const passed = retrieved !== null && retrieved.title === 'Test Movie';
      logResult('Read Item', passed, Date.now() - start, passed ? '' : 'Item not found or title mismatch');
    } catch (error) {
      logResult('Read Item', false, Date.now() - start, String(error));
    }
  }
  
  // Test 4: Update Item (Concurrency Test)
  {
    const start = Date.now();
    try {
      const updatedItem = { ...testItem, personalRating: 8.5 };
      await storeItem(testItemId, updatedItem);
      const retrieved = await getItem(testItemId);
      const passed = retrieved !== null && retrieved.personalRating === 8.5;
      logResult('Update Item', passed, Date.now() - start, passed ? '' : 'Update not persisted');
    } catch (error) {
      logResult('Update Item', false, Date.now() - start, String(error));
    }
  }
  
  // Test 5: List Items
  {
    const start = Date.now();
    try {
      const items = await listItems();
      const passed = items.length > 0;
      logResult('List Items', passed, Date.now() - start, passed ? `Found ${items.length} items` : 'No items found');
    } catch (error) {
      logResult('List Items', false, Date.now() - start, String(error));
    }
  }
  
  // Test 6: Create Override
  {
    const start = Date.now();
    try {
      await storeOverride('showcase-1', { personalRating: 9.9 });
      const override = await getOverride('showcase-1');
      const passed = override !== null && override.overrides.personalRating === 9.9;
      logResult('Create Override', passed, Date.now() - start, passed ? '' : 'Override not created');
    } catch (error) {
      logResult('Create Override', false, Date.now() - start, String(error));
    }
  }
  
  // Test 7: List Overrides
  {
    const start = Date.now();
    try {
      const overrides = await listOverrides();
      const passed = overrides.length > 0;
      logResult('List Overrides', passed, Date.now() - start, passed ? `Found ${overrides.length} overrides` : 'No overrides found');
    } catch (error) {
      logResult('List Overrides', false, Date.now() - start, String(error));
    }
  }
  
  // Test 8: Delete Override
  {
    const start = Date.now();
    try {
      await deleteOverride('showcase-1');
      const override = await getOverride('showcase-1');
      const passed = override === null;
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
      };
      await storeCollection('test-collection', testCollection);
      const retrieved = await getCollection('test-collection');
      const passed = retrieved !== null && retrieved.name === 'Test Collection';
      logResult('Create Collection', passed, Date.now() - start, passed ? '' : 'Collection not created');
    } catch (error) {
      logResult('Create Collection', false, Date.now() - start, String(error));
    }
  }
  
  // Test 10: List Collections
  {
    const start = Date.now();
    try {
      const collections = await listCollections();
      const passed = collections.length > 0;
      logResult('List Collections', passed, Date.now() - start, passed ? `Found ${collections.length} collections` : 'No collections found');
    } catch (error) {
      logResult('List Collections', false, Date.now() - start, String(error));
    }
  }
  
  // Test 11: Delete Collection
  {
    const start = Date.now();
    try {
      await deleteCollection('test-collection');
      const retrieved = await getCollection('test-collection');
      const passed = retrieved === null;
      logResult('Delete Collection', passed, Date.now() - start, passed ? 'Collection deleted' : 'Collection still exists');
    } catch (error) {
      logResult('Delete Collection', false, Date.now() - start, String(error));
    }
  }
  
  // Test 12: Create Deletion
  {
    const start = Date.now();
    try {
      await storeDeletion(testItemId, testItem, 'test-user', 'test reason');
      const deletion = await getDeletion(testItemId);
      const passed = deletion !== null && deletion.id === testItemId;
      logResult('Create Deletion', passed, Date.now() - start, passed ? '' : 'Deletion not created');
    } catch (error) {
      logResult('Create Deletion', false, Date.now() - start, String(error));
    }
  }
  
  // Test 13: Restore Item
  {
    const start = Date.now();
    try {
      await restoreItem(testItemId);
      const deletion = await getDeletion(testItemId);
      const passed = deletion === null;
      logResult('Restore Item', passed, Date.now() - start, passed ? 'Item restored' : 'Deletion still exists');
    } catch (error) {
      logResult('Restore Item', false, Date.now() - start, String(error));
    }
  }
  
  // Test 14: Final Cleanup
  {
    const start = Date.now();
    try {
      await deleteItem(testItemId);
      const retrieved = await getItem(testItemId);
      const passed = retrieved === null;
      logResult('Final Cleanup', passed, Date.now() - start, passed ? 'Test item deleted' : 'Test item still exists');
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
