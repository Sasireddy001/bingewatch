'use client';

import { useEffect } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { 
  LayoutDashboard, 
  Database, 
  Plus, 
  Upload, 
  Download, 
  Film, 
  Tv, 
  Gamepad2, 
  Music,
  Folder,
  Heart,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import Link from 'next/link';

export default function AdminOverview() {
  const { items, collections, getStatistics, loadCatalog, isLoading, error } = useMediaStoreV2();
  const stats = getStatistics();

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  if (isLoading) {
    return (
      <div style={{ padding: '24px', color: '#9ca3af' }}>Loading...</div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '24px', color: '#ef4444' }}>Error: {error}</div>
    );
  }

  const quickActions = [
    {
      icon: Plus,
      label: 'Add Item',
      href: '/admin/add',
      color: '#10b981',
      description: 'Add new media to catalog',
    },
    {
      icon: Upload,
      label: 'Bulk Import',
      href: '/admin/bulk-import',
      color: '#3b82f6',
      description: 'Import multiple items at once',
    },
    {
      icon: Database,
      label: 'Media Library',
      href: '/admin/library',
      color: '#8b5cf6',
      description: 'View and manage all items',
    },
    {
      icon: Download,
      label: 'Export Backup',
      href: '/admin/import-export',
      color: '#f59e0b',
      description: 'Download catalog as JSON',
    },
  ];

  const statCards = [
    { icon: Database, label: 'Total Items', value: items.length, color: '#10b981' },
    { icon: Film, label: 'Movies', value: stats.totalMovies, color: '#3b82f6' },
    { icon: Tv, label: 'Anime', value: stats.totalAnime, color: '#8b5cf6' },
    { icon: Tv, label: 'Series', value: stats.totalSeries, color: '#ec4899' },
    { icon: Gamepad2, label: 'Games', value: stats.totalGames, color: '#f59e0b' },
    { icon: Music, label: 'Music', value: stats.totalMusic, color: '#06b6d4' },
    { icon: Folder, label: 'Collections', value: collections.length, color: '#6366f1' },
    { icon: Heart, label: 'Favorites', value: stats.totalFavorites, color: '#ec4899' },
  ];

  return (
    <div style={{ padding: '24px' }}>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{
          fontSize: 'clamp(24px, 4vw, 32px)',
          fontWeight: 'bold',
          color: '#ffffff',
          margin: '0 0 8px 0',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}>
          <LayoutDashboard style={{ width: '32px', height: '32px', color: '#10b981' }} />
          Overview
        </h1>
        <p style={{ color: '#9ca3af', margin: 0 }}>
          Manage your entertainment archive
        </p>
      </div>

      {/* Statistics Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '16px',
        marginBottom: '32px',
      }}>
        {statCards.map((stat) => (
          <div
            key={stat.label}
            style={{
              backgroundColor: '#1a1a2e',
              border: '1px solid #1e293b',
              borderRadius: '12px',
              padding: '20px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <stat.icon style={{ width: '24px', height: '24px', color: stat.color }} />
              <span style={{ color: '#9ca3af', fontSize: '14px' }}>{stat.label}</span>
            </div>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff' }}>
              {stat.value}
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{
          fontSize: '20px',
          fontWeight: 'bold',
          color: '#ffffff',
          marginBottom: '16px',
        }}>
          Quick Actions
        </h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '16px',
        }}>
          {quickActions.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                backgroundColor: '#1a1a2e',
                border: '1px solid #1e293b',
                borderRadius: '12px',
                padding: '20px',
                textDecoration: 'none',
                color: '#ffffff',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#1e293b';
                e.currentTarget.style.borderColor = action.color;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#1a1a2e';
                e.currentTarget.style.borderColor = '#1e293b';
              }}
            >
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '10px',
                backgroundColor: `${action.color}20`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <action.icon style={{ width: '24px', height: '24px', color: action.color }} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '16px', fontWeight: '600', marginBottom: '4px' }}>
                  {action.label}
                </div>
                <div style={{ fontSize: '14px', color: '#9ca3af' }}>
                  {action.description}
                </div>
              </div>
              <ArrowRight style={{ width: '20px', height: '20px', color: '#9ca3af' }} />
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Items */}
      <div>
        <h2 style={{
          fontSize: '20px',
          fontWeight: 'bold',
          color: '#ffffff',
          marginBottom: '16px',
        }}>
          Recently Added
        </h2>
        <div style={{
          backgroundColor: '#1a1a2e',
          border: '1px solid #1e293b',
          borderRadius: '12px',
          padding: '16px',
        }}>
          {items.slice(0, 5).length === 0 ? (
            <div style={{ color: '#9ca3af', textAlign: 'center', padding: '40px' }}>
              No items yet. Add your first item!
            </div>
          ) : (
            items.slice(0, 5).map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  padding: '12px',
                  borderBottom: '1px solid #1e293b',
                }}
                style={{
                  ...(items.slice(0, 5).indexOf(item) === items.slice(0, 5).length - 1 ? { borderBottom: 'none' } : {}),
                }}
              >
                {item.poster && (
                  <img
                    src={item.poster}
                    alt={item.title}
                    style={{
                      width: '48px',
                      height: '72px',
                      objectFit: 'cover',
                      borderRadius: '6px',
                    }}
                  />
                )}
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '16px', fontWeight: '600', color: '#ffffff', marginBottom: '4px' }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: '14px', color: '#9ca3af' }}>
                    {item.type} • {item.releaseYear}
                  </div>
                </div>
                {item.personalRating && (
                  <div style={{
                    backgroundColor: '#10b98120',
                    color: '#10b981',
                    padding: '4px 8px',
                    borderRadius: '6px',
                    fontSize: '14px',
                    fontWeight: '600',
                  }}>
                    {item.personalRating}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
