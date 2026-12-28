'use client';

import { useState, useEffect } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { X, Plus, GripVertical, Star, Image as ImageIcon } from 'lucide-react';

export default function HeroManagement() {
  const { items } = useMediaStoreV2();
  const [heroItemIds, setHeroItemIds] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [availableItems, setAvailableItems] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const MAX_HERO_ITEMS = 8;

  // Fetch hero items on load
  useEffect(() => {
    fetchHeroItems();
  }, []);

  // Update available items when search query or items change
  useEffect(() => {
    const filtered = items.filter(item => {
      const isInHero = heroItemIds.includes(item.id);
      const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase());
      return !isInHero && matchesSearch;
    });
    setAvailableItems(filtered);
  }, [items, heroItemIds, searchQuery]);

  const fetchHeroItems = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/admin/hero');
      if (!response.ok) {
        console.error('Failed to fetch hero items:', response.statusText);
        return;
      }
      const data = await response.json();
      if (data.heroItems && Array.isArray(data.heroItems)) {
        setHeroItemIds(data.heroItems);
        console.log('[Hero] Loaded hero items:', data.heroItems);
      } else {
        console.warn('Invalid hero items data received');
      }
    } catch (error) {
      console.error('Failed to fetch hero items:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const response = await fetch('/api/admin/hero', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ heroItems: heroItemIds }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update hero section');
      }

      const data = await response.json();
      if (data.success) {
        alert('Hero section updated successfully!');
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

  const heroItems = items.filter(item => heroItemIds.includes(item.id));

  if (isLoading) {
    return (
      <div style={{ padding: '24px', color: '#9ca3af' }}>
        Loading hero section...
      </div>
    );
  }

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', marginBottom: '8px' }}>
            Hero Section Management
          </h1>
          <p style={{ color: '#9ca3af', fontSize: '14px' }}>
            Manage items that appear in the hero section on the homepage (max {MAX_HERO_ITEMS} items)
          </p>
        </div>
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
            cursor: isSaving || heroItemIds.length === 0 ? 'not-allowed' : 'pointer',
          }}
        >
          {isSaving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      {/* Current Hero Items */}
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: '600', color: '#ffffff', marginBottom: '16px' }}>
          Current Hero Items ({heroItemIds.length}/{MAX_HERO_ITEMS})
        </h2>
        {heroItems.length === 0 ? (
          <div style={{
            padding: '48px',
            backgroundColor: '#171717',
            border: '1px dashed #333333',
            borderRadius: '12px',
            textAlign: 'center',
            color: '#9ca3af',
          }}>
            No items in hero section. Add items from the list below.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '16px' }}>
            {heroItems.map((item, index) => (
              <div
                key={item.id}
                style={{
                  backgroundColor: '#171717',
                  border: '1px solid #262626',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  position: 'relative',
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
                  }}
                >
                  <X style={{ width: '16px', height: '16px', color: '#ffffff' }} />
                </button>
                {item.poster ? (
                  <img
                    src={item.poster}
                    alt={item.title}
                    style={{ width: '100%', height: '150px', objectFit: 'cover' }}
                  />
                ) : (
                  <div style={{
                    width: '100%',
                    height: '150px',
                    backgroundColor: '#262626',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    <ImageIcon style={{ width: '48px', height: '48px', color: '#525252' }} />
                  </div>
                )}
                <div style={{ padding: '12px' }}>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#ffffff', marginBottom: '4px' }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '4px' }}>
                    {item.type} • {item.releaseYear}
                  </div>
                  {item.personalRating && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Star style={{ width: '12px', height: '12px', color: '#fbbf24', fill: '#fbbf24' }} />
                      <span style={{ fontSize: '12px', color: '#9ca3af' }}>{item.personalRating}/10</span>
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
        <h2 style={{ fontSize: '20px', fontWeight: '600', color: '#ffffff', marginBottom: '16px' }}>
          Add Items to Hero Section
        </h2>

        <input
          type="text"
          placeholder="Search items..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            width: '100%',
            padding: '12px',
            marginBottom: '16px',
            backgroundColor: '#262626',
            border: '1px solid #333333',
            color: '#ffffff',
            borderRadius: '8px',
            outline: 'none',
          }}
        />

        {availableItems.length === 0 ? (
          <div style={{
            padding: '32px',
            backgroundColor: '#171717',
            borderRadius: '12px',
            textAlign: 'center',
            color: '#9ca3af',
          }}>
            {searchQuery ? 'No items match your search' : 'All items are already in the hero section'}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '16px' }}>
            {availableItems.slice(0, 20).map((item) => (
              <div
                key={item.id}
                style={{
                  backgroundColor: '#171717',
                  border: '1px solid #262626',
                  borderRadius: '12px',
                  overflow: 'hidden',
                }}
              >
                {item.poster ? (
                  <img
                    src={item.poster}
                    alt={item.title}
                    style={{ width: '100%', height: '150px', objectFit: 'cover' }}
                  />
                ) : (
                  <div style={{
                    width: '100%',
                    height: '150px',
                    backgroundColor: '#262626',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    <ImageIcon style={{ width: '48px', height: '48px', color: '#525252' }} />
                  </div>
                )}
                <div style={{ padding: '12px' }}>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#ffffff', marginBottom: '4px' }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '8px' }}>
                    {item.type} • {item.releaseYear}
                  </div>
                  <button
                    onClick={() => handleAddItem(item.id)}
                    disabled={heroItemIds.length >= MAX_HERO_ITEMS}
                    style={{
                      width: '100%',
                      padding: '8px',
                      backgroundColor: heroItemIds.length >= MAX_HERO_ITEMS ? '#1e293b' : '#3b82f6',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '6px',
                      fontWeight: '600',
                      fontSize: '13px',
                      cursor: heroItemIds.length >= MAX_HERO_ITEMS ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '4px',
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
  );
}
