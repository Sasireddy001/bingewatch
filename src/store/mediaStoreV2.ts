/**
 * MediaStore V2 - Integrated with Catalog Resolver
 * 
 * This version integrates the three-layer persistence model:
 * - Static Catalog (read-only baseline)
 * - Persistent Overrides (admin changes to static items)
 * - Admin-Created Items (full admin control)
 */

import { create } from 'zustand';
import { MediaItem, MediaType, MediaStatus, Collection, WatchHistoryEntry } from '@/types/media';
import {
  resolveCatalog,
  getItemById,
  isStaticItem,
  saveOverride,
  softDeleteItem,
  restoreItem,
  permanentDeleteItem
} from '@/lib/catalogResolver';
import { listCollections as listPostgresCollections, isConfigured as postgresIsConfigured } from '@/lib/postgresStorage';
import { logActivity } from '@/lib/activityLogger';

// Initial collections
const initialCollections: Collection[] = [
  { id: 'masterpieces', name: 'Masterpieces', description: 'Top-rated content', color: '#8b5cf6', icon: '⭐', createdAt: new Date('2020-01-01') },
  { id: 'watching', name: 'Currently Watching', description: 'In progress', color: '#06b6d4', icon: '▶️', createdAt: new Date('2020-01-01') },
  { id: 'to-watch', name: 'To Watch', description: 'Planned', color: '#10b981', icon: '📋', createdAt: new Date('2020-01-01') },
];

interface MediaStoreV2 {
  items: MediaItem[];
  collections: Collection[];
  isLoading: boolean;
  error: string | null;
  
  // Catalog management
  loadCatalog: () => Promise<void>;
  reloadCatalog: () => Promise<void>;
  
  // CRUD operations
  addItem: (item: Omit<MediaItem, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateItem: (id: string, updates: Partial<MediaItem>) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  restoreItem: (id: string) => Promise<void>;
  permanentDeleteItem: (id: string) => Promise<void>;
  
  // Favorites
  toggleFavorite: (id: string) => Promise<void>;
  
  // Collections
  addCollection: (collection: Omit<Collection, 'id' | 'createdAt'>) => Promise<void>;
  updateCollection: (id: string, updates: Partial<Collection>) => Promise<void>;
  deleteCollection: (id: string) => Promise<void>;
  
  // Filtering
  filterByType: (type: MediaType) => MediaItem[];
  filterByStatus: (status: MediaStatus) => MediaItem[];
  filterByGenre: (genre: string) => MediaItem[];
  filterByTag: (tag: string) => MediaItem[];
  filterByCollection: (collectionId: string) => MediaItem[];
  searchItems: (query: string) => MediaItem[];
  filterByFavorites: () => MediaItem[];
  
  // Statistics
  getStatistics: () => {
    totalMovies: number;
    totalAnime: number;
    totalSeries: number;
    totalGames: number;
    totalMusic: number;
    totalFavorites: number;
  };
  
  // Export/Import
  exportToJSON: () => string;
  importFromJSON: (jsonData: string) => Promise<void>;
}

// Helper function to sync item to server-side API
async function syncItemToServer(item: MediaItem): Promise<void> {
  try {
    const sessionToken = typeof window !== 'undefined' ? localStorage.getItem('adminSessionToken') : null;
    if (!sessionToken) {
      console.warn('[MediaStoreV2] No session token, skipping server sync');
      return;
    }

    const response = await fetch('/api/admin/add-item', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${sessionToken}`,
      },
      body: JSON.stringify(item),
    });

    if (!response.ok) {
      throw new Error(`Server sync failed: ${response.status}`);
    }

    const data = await response.json();
    if (!data.success) {
      throw new Error(data.error || 'Server sync failed');
    }
  } catch (error) {
    throw error;
  }
}

// Helper function to delete item from server-side API
async function deleteItemFromServer(id: string): Promise<void> {
  try {
    const sessionToken = typeof window !== 'undefined' ? localStorage.getItem('adminSessionToken') : null;
    if (!sessionToken) {
      console.warn('[MediaStoreV2] No session token, skipping server delete');
      return;
    }

    const response = await fetch('/api/admin/delete-item', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${sessionToken}`,
      },
      body: JSON.stringify({ id }),
    });

    if (!response.ok) {
      throw new Error(`Server delete failed: ${response.status}`);
    }

    const data = await response.json();
    if (!data.success) {
      throw new Error(data.error || 'Server delete failed');
    }
  } catch (error) {
    throw error;
  }
}

// Helper function to get current admin email
function getAdminEmail(): string {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('adminEmail') || 'unknown';
  }
  return 'unknown';
}

export const useMediaStoreV2 = create<MediaStoreV2>()((set, get) => ({
  items: [],
  collections: initialCollections,
  isLoading: false,
  error: null,

  loadCatalog: async () => {
    set({ isLoading: true, error: null });
    try {
      const items = await resolveCatalog();
      let collections = initialCollections;

      if (postgresIsConfigured()) {
        const postgresCollections = await listPostgresCollections();
        if (postgresCollections.length > 0) {
          collections = postgresCollections;
        }
      }

      set({ items, collections, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to load catalog',
        isLoading: false
      });
    }
  },

  reloadCatalog: async () => {
    await get().loadCatalog();
  },

  addItem: async (item) => {
    set({ isLoading: true, error: null });

    try {
      // Generate ID
      const id = `${item.type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

      const newItem: MediaItem = {
        ...item,
        id,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      console.log('[MediaStoreV2] Adding item:', newItem);

      // Sync to server - NO fallback to localStorage
      await syncItemToServer(newItem);
      console.log('[MediaStoreV2] Server sync successful');

      // Log activity
      try {
        await logActivity({
          action: 'item_added',
          itemId: id,
          itemType: item.type,
          newValues: newItem,
          performedBy: getAdminEmail(),
        });
      } catch (error) {
        console.warn('[MediaStoreV2] Failed to log activity:', error);
      }

      // Reload catalog from server to ensure consistency
      console.log('[MediaStoreV2] Reloading catalog after adding item');
      await get().loadCatalog();

      set({ isLoading: false });
    } catch (error) {
      console.error('[MediaStoreV2] Failed to add item:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to add item';
      set({
        error: errorMessage,
        isLoading: false
      });
      throw new Error(errorMessage);
    }
  },

  updateItem: async (id, updates) => {
    set({ isLoading: true, error: null });
    
    try {
      const state = get();
      const existingItem = state.items.find(item => item.id === id);
      
      if (!existingItem) {
        throw new Error('Item not found');
      }

      // Calculate changed fields
      const changedFields = Object.keys(updates).filter(key => {
        const existingValue = (existingItem as any)[key];
        const newValue = (updates as any)[key];
        return JSON.stringify(existingValue) !== JSON.stringify(newValue);
      });

      const updatedItem: MediaItem = {
        ...existingItem,
        ...updates,
        updatedAt: new Date(),
      };

      // Check if it's a static item
      if (isStaticItem(id)) {
        // Static items cannot be edited via API routes currently
        // This would require additional API endpoints
        console.warn('[MediaStoreV2] Editing static items not yet supported');
      } else {
        // Sync admin-created item to server - NO fallback to localStorage
        await syncItemToServer(updatedItem);
      }

      // Log activity
      if (changedFields.length > 0) {
        await logActivity({
          action: 'item_edited',
          itemId: id,
          itemType: existingItem.type,
          changedFields,
          previousValues: changedFields.reduce((acc, key) => {
            acc[key] = (existingItem as any)[key];
            return acc;
          }, {} as any),
          newValues: changedFields.reduce((acc, key) => {
            acc[key] = (updates as any)[key];
            return acc;
          }, {} as any),
          performedBy: getAdminEmail(),
        });
      }

      // Reload catalog to get updated item
      await get().loadCatalog();

      set({ isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to update item',
        isLoading: false 
      });
      throw error;
    }
  },

  deleteItem: async (id) => {
    set({ isLoading: true, error: null });
    
    try {
      const state = get();
      const existingItem = state.items.find(item => item.id === id);
      
      if (!existingItem) {
        throw new Error('Item not found');
      }

      // Log activity before deletion
      await logActivity({
        action: 'item_deleted',
        itemId: id,
        itemType: existingItem.type,
        previousValues: existingItem,
        performedBy: getAdminEmail(),
      });

      // Check if it's a static item
      if (isStaticItem(id)) {
        // Static items cannot be deleted via API routes currently
        console.warn('[MediaStoreV2] Deleting static items not yet supported');
      } else {
        // Delete admin-created item from server - NO fallback to localStorage
        await deleteItemFromServer(id);
      }

      // Reload catalog to reflect deletion
      await get().loadCatalog();

      set({ isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to delete item',
        isLoading: false 
      });
      throw error;
    }
  },

  restoreItem: async (id) => {
    set({ isLoading: true, error: null });

    try {
      // Restore functionality not yet implemented for API routes
      console.warn('[MediaStoreV2] Restore not yet supported');

      // Reload catalog
      await get().loadCatalog();
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to restore item',
        isLoading: false 
      });
      throw error;
    }
  },

  permanentDeleteItem: async (id) => {
    set({ isLoading: true, error: null });

    try {
      // Permanent delete functionality not yet implemented for API routes
      console.warn('[MediaStoreV2] Permanent delete not yet supported');

      // Remove from local state
      set(state => ({
        items: state.items.filter(item => item.id !== id),
        isLoading: false,
      }));
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to permanently delete item',
        isLoading: false 
      });
      throw error;
    }
  },

  toggleFavorite: async (id) => {
    const state = get();
    const item = state.items.find(item => item.id === id);
    
    if (!item) {
      throw new Error('Item not found');
    }

    await get().updateItem(id, { isFavorite: !item.isFavorite });
  },

  addCollection: async (collection) => {
    const id = `collection-${Date.now()}`;
    const newCollection: Collection = {
      ...collection,
      id,
      createdAt: new Date(),
    };

    // Store in Blob if configured
    if (postgresIsConfigured()) {
      try {
        const { storeCollection } = await import('@/lib/postgresStorage');
        await storeCollection(id, newCollection);
      } catch (error) {
        // Silent failure
      }
    }

    set(state => ({
      collections: [...state.collections, newCollection],
    }));
  },

  updateCollection: async (id, updates) => {
    const updated = { ...updates, updatedAt: new Date() };
    
    // Store in Blob if configured
    if (postgresIsConfigured()) {
      try {
        const { storeCollection } = await import('@/lib/postgresStorage');
        await storeCollection(id, updated);
      } catch (error) {
        // Silent failure
      }
    }

    set(state => ({
      collections: state.collections.map(col => 
        col.id === id ? { ...col, ...updated } : col
      ),
    }));
  },

  deleteCollection: async (id) => {
    // Delete from Blob if configured
    if (postgresIsConfigured()) {
      try {
        const { deleteCollection } = await import('@/lib/postgresStorage');
        await deleteCollection(id);
      } catch (error) {
        // Silent failure
      }
    }

    set(state => ({
      collections: state.collections.filter(col => col.id !== id),
    }));
  },

  filterByType: (type) => {
    return get().items.filter(item => item.type === type);
  },

  filterByStatus: (status) => {
    return get().items.filter(item => item.status === status);
  },

  filterByGenre: (genre) => {
    return get().items.filter(item =>
      (item.genres || []).some(g => g.toLowerCase() === genre.toLowerCase())
    );
  },

  filterByTag: (tag) => {
    return get().items.filter(item =>
      (item.tags || []).some(t => t.toLowerCase() === tag.toLowerCase())
    );
  },

  filterByCollection: (collectionId) => {
    return get().items.filter(item =>
      (item.collections || []).includes(collectionId)
    );
  },

  searchItems: (query) => {
    const lowerQuery = query.toLowerCase();
    return get().items.filter(item =>
      item.title.toLowerCase().includes(lowerQuery) ||
      (item.description || '').toLowerCase().includes(lowerQuery) ||
      item.category.toLowerCase().includes(lowerQuery) ||
      (item.genres || []).some(g => g.toLowerCase().includes(lowerQuery)) ||
      (item.tags || []).some(t => t.toLowerCase().includes(lowerQuery))
    );
  },

  filterByFavorites: () => {
    return get().items.filter(item => item.isFavorite);
  },

  getStatistics: () => {
    const items = get().items;
    
    return {
      totalMovies: items.filter(item => item.type === 'movie').length,
      totalAnime: items.filter(item => item.type === 'anime').length,
      totalSeries: items.filter(item => item.type === 'series').length,
      totalGames: items.filter(item => item.type === 'game').length,
      totalMusic: items.filter(item => item.type === 'music').length,
      totalFavorites: items.filter(item => item.isFavorite).length,
    };
  },

  exportToJSON: () => {
    const state = get();
    return JSON.stringify({
      items: state.items,
      collections: state.collections,
      exportedAt: new Date().toISOString(),
    }, null, 2);
  },

  importFromJSON: async (jsonData) => {
    set({ isLoading: true, error: null });
    
    try {
      const data = JSON.parse(jsonData);
      
      if (!data.items || !Array.isArray(data.items)) {
        throw new Error('Invalid JSON format: missing items array');
      }

      // Add all items
      for (const item of data.items) {
        const { id, createdAt, updatedAt, ...itemData } = item;
        await get().addItem(itemData);
      }

      // Import collections if present
      if (data.collections && Array.isArray(data.collections)) {
        for (const collection of data.collections) {
          const { id, createdAt, ...collectionData } = collection;
          await get().addCollection(collectionData);
        }
      }

      set({ isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to import JSON',
        isLoading: false 
      });
      throw error;
    }
  },
}));

// Initialize catalog on mount
if (typeof window !== 'undefined') {
  useMediaStoreV2.getState().loadCatalog().catch(err => console.error('Failed to load catalog:', err));
}
