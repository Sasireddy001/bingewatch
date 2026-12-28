'use client';

import { useState, useEffect } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { X, Plus, GripVertical, Star, Image as ImageIcon } from 'lucide-react';

export default function HeroManagement() {
  const { items, loadCatalog } = useMediaStoreV2();
  const [heroItemIds, setHeroItemIds] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [availableItems, setAvailableItems] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [catalogLoaded, setCatalogLoaded] = useState(false);
  const [isAutoAdding, setIsAutoAdding] = useState(false);

  const MAX_HERO_ITEMS = 8;

  // Load catalog on mount
  useEffect(() => {
    loadCatalog().then(() => {
      setCatalogLoaded(true);
      console.log('[Hero] Catalog loaded, items count:', items.length);
    });
  }, [loadCatalog]);

  // Fetch hero items on load
  useEffect(() => {
    fetchHeroItems();
  }, []);

  // Update available items when search query or items change (only after catalog is loaded)
  useEffect(() => {
    if (!catalogLoaded) return;
    
    const filtered = items.filter(item => {
      const isInHero = heroItemIds.includes(item.id);
      const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase());
      return !isInHero && matchesSearch;
    });
    setAvailableItems(filtered);
    console.log('[Hero] Available items filtered:', filtered.length, 'Total items:', items.length, 'Hero IDs:', heroItemIds);
  }, [items, heroItemIds, searchQuery, catalogLoaded]);

  // Debug: Log hero items when they change (only after catalog is loaded)
  useEffect(() => {
    if (!catalogLoaded) return;
    
    const heroItems = items.filter(item => heroItemIds.includes(item.id));
    console.log('[Hero] Hero items filtered:', heroItems.length, heroItems.map(i => ({ id: i.id, title: i.title })));
    console.log('[Hero] All item IDs:', items.map(i => ({ id: i.id, title: i.title })));
  }, [heroItemIds, items, catalogLoaded]);

  const fetchHeroItems = async () => {
    setIsLoading(true);
    try {
      console.log('[Hero] Fetching hero items from API...');
      const response = await fetch('/api/admin/hero');
      console.log('[Hero] API response status:', response.status);
      
      if (!response.ok) {
        console.error('Failed to fetch hero items:', response.statusText);
        const errorText = await response.text();
        console.error('Error response:', errorText);
        return;
      }
      
      const data = await response.json();
      console.log('[Hero] API response data:', data);
      
      if (data.heroItems && Array.isArray(data.heroItems)) {
        setHeroItemIds(data.heroItems);
        console.log('[Hero] Loaded hero item IDs:', data.heroItems);
      } else {
        console.warn('Invalid hero items data received:', data);
        // If data is empty or invalid, set empty array
        setHeroItemIds([]);
      }
    } catch (error) {
      console.error('Failed to fetch hero items:', error);
      setHeroItemIds([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      console.log('[Hero] Saving hero items:', heroItemIds);
      const response = await fetch('/api/admin/hero', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ heroItems: heroItemIds }),
      });

      console.log('[Hero] Save response status:', response.status);
      const responseText = await response.text();
      console.log('[Hero] Save response text:', responseText);
      
      if (!response.ok) {
        let errorData;
        try {
          errorData = JSON.parse(responseText);
        } catch {
          errorData = { error: responseText };
        }
        console.error('[Hero] Save error:', errorData);
        throw new Error(errorData.error || 'Failed to update hero section');
      }

      const data = JSON.parse(responseText);
      console.log('[Hero] Save response data:', data);
      if (data.success) {
        alert('Hero section updated successfully!');
        // Re-fetch to verify
        await fetchHeroItems();
      } else {
        throw new Error('Failed to update hero section');
      }
    } catch (error) {
      console.error('Failed to save hero items:', error);
      alert('Failed to update hero section: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddItem = (itemId: string) => {
    if (heroItemIds.length >= MAX_HERO_ITEMS) {
      alert(`Maximum ${MAX_HERO_ITEMS} items allowed in hero section`);
      return;
    }
    setHeroItemIds([...heroItemIds, itemId]);
  };

  const handleRemoveItem = (itemId: string) => {
    setHeroItemIds(heroItemIds.filter(id => id !== itemId));
  };

  const handleAutoAdd = async () => {
    setIsAutoAdding(true);
    try {
      console.log('[Hero] Auto-adding first 2 items to hero...');
      const response = await fetch('/api/admin/auto-add-hero', {
        method: 'POST',
      });

      const data = await response.json();
      console.log('[Hero] Auto-add response:', data);

      if (data.success) {
        setHeroItemIds(data.heroItems);
        alert(`Successfully added ${data.heroItems.length} items to hero section!`);
        // Re-fetch to verify
        await fetchHeroItems();
      } else {
        throw new Error(data.error || 'Failed to auto-add items');
      }
    } catch (error) {
      console.error('Failed to auto-add items:', error);
      alert('Failed to auto-add items: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setIsAutoAdding(false);
    }
  };

  const heroItems = items.filter(item => heroItemIds.includes(item.id));

  // Also track items that couldn't be found (for debugging)
  const missingHeroItems = heroItemIds.filter(id => !items.find(item => item.id === id));
  if (missingHeroItems.length > 0) {
    console.warn('[Hero] Could not find items with IDs:', missingHeroItems);
  }

  if (isLoading || !catalogLoaded) {
    return (
      <div style={{ padding: '24px', color: '#9ca3af' }}>
        {isLoading ? 'Loading hero section...' : 'Loading catalog...'}
      </div>
    );
  }

  return (
    <>
      <style jsx>{`
        @media (max-width: 768px) {
          .hero-grid {
            grid-template-columns: 1fr !important;
          }
          .header-section {
            flex-direction: column !important;
            align-items: flex-start !important;
            gap: '16px' !important;
          }
          .header-section button {
            width: 100% !important;
          }
        }
      `}</style>
      <div style={{ padding: '24px' }}>
        <div className="header-section" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>
              Hero Section Management
            </h1>
            <p style={{ color: '#9ca3af', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>
              Manage items that appear in the hero section on the homepage (max {MAX_HERO_ITEMS} items)
            </p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              onClick={handleAutoAdd}
              disabled={isAutoAdding}
              style={{
                padding: '12px 24px',
                backgroundColor: isAutoAdding ? '#1e293b' : '#3b82f6',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                fontWeight: '600',
                fontSize: '14px',
                fontFamily: 'Inter, sans-serif',
                cursor: isAutoAdding ? 'not-allowed' : 'pointer',
              }}
            >
              {isAutoAdding ? 'Adding...' : 'Auto-Add First 2 Items'}
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving || heroItemIds.length === 0}
              style={{
                padding: '12px 24px',
                backgroundColor: isSaving || heroItemIds.length === 0 ? '#1e293b' : '#10b981',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                fontWeight: '600',
                fontSize: '14px',
                fontFamily: 'Inter, sans-serif',
                cursor: isSaving || heroItemIds.length === 0 ? 'not-allowed' : 'pointer',
              }}
            >
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>

        {/* Current Hero Items */}
        <div style={{ marginBottom: '32px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: '600', color: '#ffffff', marginBottom: '16px', fontFamily: 'Inter, sans-serif' }}>
            Current Hero Items ({heroItemIds.length}/{MAX_HERO_ITEMS})
          </h2>
          {missingHeroItems.length > 0 && (
            <div style={{
              padding: '12px',
              backgroundColor: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: '8px',
              marginBottom: '16px',
              color: '#ef4444',
              fontSize: '12px',
              fontFamily: 'Inter, sans-serif',
            }}>
              Warning: {missingHeroItems.length} item(s) could not be found in your library. IDs: {missingHeroItems.join(', ')}
            </div>
          )}
          {heroItems.length === 0 ? (
            <div style={{
              padding: '48px',
              backgroundColor: '#171717',
              border: '1px dashed #333333',
              borderRadius: '12px',
              textAlign: 'center',
              color: '#9ca3af',
              fontSize: '14px',
              fontFamily: 'Inter, sans-serif',
            }}>
              No items in hero section. Add items from the list below.
            </div>
          ) : (
            <div className="hero-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
              {heroItems.map((item, index) => (
                <div
                  key={item.id}
                  style={{
                    backgroundColor: '#171717',
                    border: '1px solid #262626',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    position: 'relative',
                    transition: 'border-color 0.2s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#3b82f6';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = '#262626';
                  }}
                >
                  <div style={{ position: 'absolute', top: '8px', left: '8px', zIndex: 10 }}>
                    <div style={{
                      backgroundColor: 'rgba(0, 0, 0, 0.7)',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      color: '#ffffff',
                      fontSize: '12px',
                      fontWeight: '600',
                      fontFamily: 'Inter, sans-serif',
                    }}>
                      #{index + 1}
                    </div>
                  </div>
                  <button
                    onClick={() => handleRemoveItem(item.id)}
                    style={{
                      position: 'absolute',
                      top: '8px',
                      right: '8px',
                      backgroundColor: 'rgba(239, 68, 68, 0.9)',
                      border: 'none',
                      borderRadius: '50%',
                      width: '32px',
                      height: '32px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      zIndex: 10,
                      transition: 'background-color 0.2s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 1)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.9)';
                    }}
                  >
                    <X style={{ width: '16px', height: '16px', color: '#ffffff' }} />
                  </button>
                  {item.poster ? (
                    <img
                      src={item.poster}
                      alt={item.title}
                      style={{ width: '100%', height: '160px', objectFit: 'cover' }}
                    />
                  ) : (
                    <div style={{
                      width: '100%',
                      height: '160px',
                      backgroundColor: '#262626',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      <ImageIcon style={{ width: '48px', height: '48px', color: '#525252' }} />
                    </div>
                  )}
                  <div style={{ padding: '12px' }}>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#ffffff', marginBottom: '4px', fontFamily: 'Inter, sans-serif', lineHeight: '1.4' }}>
                      {item.title}
                    </div>
                    <div style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '6px', fontFamily: 'Inter, sans-serif' }}>
                      {item.type} • {item.releaseYear}
                    </div>
                    {item.personalRating && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Star style={{ width: '12px', height: '12px', color: '#fbbf24', fill: '#fbbf24' }} />
                        <span style={{ fontSize: '12px', color: '#9ca3af', fontFamily: 'Inter, sans-serif' }}>{item.personalRating}/10</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add Items */}
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: '600', color: '#ffffff', marginBottom: '16px', fontFamily: 'Inter, sans-serif' }}>
            Add Items to Hero Section
          </h2>

          {/* Debug Info */}
          <div style={{
            padding: '12px',
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            border: '1px solid rgba(59, 130, 246, 0.3)',
            borderRadius: '8px',
            marginBottom: '16px',
            fontSize: '12px',
            fontFamily: 'Inter, sans-serif',
            color: '#60a5fa',
          }}>
            <div><strong>Debug Info:</strong></div>
            <div>Total items in catalog: {items.length}</div>
            <div>Hero item IDs: {heroItemIds.length} items</div>
            <div>Hero IDs: {heroItemIds.join(', ') || '(none)'}</div>
            <div>Catalog loaded: {catalogLoaded ? 'Yes' : 'No'}</div>
            <div>Available items: {availableItems.length}</div>
          </div>

          <input
            type="text"
            placeholder="Search items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '12px 16px',
              marginBottom: '16px',
              backgroundColor: '#262626',
              border: '1px solid #333333',
              color: '#ffffff',
              borderRadius: '8px',
              outline: 'none',
              fontSize: '14px',
              fontFamily: 'Inter, sans-serif',
            }}
          />

          {availableItems.length === 0 ? (
            <div style={{
              padding: '32px',
              backgroundColor: '#171717',
              borderRadius: '12px',
              textAlign: 'center',
              color: '#9ca3af',
              fontSize: '14px',
              fontFamily: 'Inter, sans-serif',
            }}>
              {searchQuery ? 'No items match your search' : 'All items are already in the hero section'}
            </div>
          ) : (
            <div className="hero-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
              {availableItems.slice(0, 20).map((item) => (
                <div
                  key={item.id}
                  style={{
                    backgroundColor: '#171717',
                    border: '1px solid #262626',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    transition: 'border-color 0.2s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#3b82f6';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = '#262626';
                  }}
                >
                  {item.poster ? (
                    <img
                      src={item.poster}
                      alt={item.title}
                      style={{ width: '100%', height: '160px', objectFit: 'cover' }}
                    />
                  ) : (
                    <div style={{
                      width: '100%',
                      height: '160px',
                      backgroundColor: '#262626',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      <ImageIcon style={{ width: '48px', height: '48px', color: '#525252' }} />
                    </div>
                  )}
                  <div style={{ padding: '12px' }}>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#ffffff', marginBottom: '4px', fontFamily: 'Inter, sans-serif', lineHeight: '1.4' }}>
                      {item.title}
                    </div>
                    <div style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '12px', fontFamily: 'Inter, sans-serif' }}>
                      {item.type} • {item.releaseYear}
                    </div>
                    <button
                      onClick={() => handleAddItem(item.id)}
                      disabled={heroItemIds.length >= MAX_HERO_ITEMS}
                      style={{
                        width: '100%',
                        padding: '10px',
                        backgroundColor: heroItemIds.length >= MAX_HERO_ITEMS ? '#1e293b' : '#3b82f6',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '6px',
                        fontWeight: '600',
                        fontSize: '13px',
                        fontFamily: 'Inter, sans-serif',
                        cursor: heroItemIds.length >= MAX_HERO_ITEMS ? 'not-allowed' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        transition: 'background-color 0.2s ease',
                      }}
                      onMouseEnter={(e) => {
                        if (heroItemIds.length < MAX_HERO_ITEMS) {
                          e.currentTarget.style.backgroundColor = '#2563eb';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (heroItemIds.length < MAX_HERO_ITEMS) {
                          e.currentTarget.style.backgroundColor = '#3b82f6';
                        }
                      }}
                    >
                      <Plus style={{ width: '14px', height: '14px' }} />
                      Add to Hero
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
