// Navigation component with responsive desktop/mobile views
// Admin navigation fixed with maxWidth: 1600px, reduced gap, and overflowX for horizontal scrolling

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Award } from 'lucide-react';

const navItems = [
  { href: '/', label: 'Home' },
  { href: '/masterpiece-vault', label: 'Masterpieces' },
  { href: '/movies', label: 'Movies' },
  { href: '/anime', label: 'Anime' },
  { href: '/series', label: 'Series' },
  { href: '/games', label: 'Games' },
  { href: '/music', label: 'Music' },
  { href: '/collections', label: 'Collections' },
  { href: '/favorites', label: 'Favorites' },
  { href: '/search', label: 'Search' },
  { href: '/admin', label: 'Admin' },
];

export default function Navigation() {
  const pathname = usePathname();

  // Helper to check if a route is active (handles dynamic routes)
  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <nav style={{ position: 'sticky', top: 0, zIndex: 50, backgroundColor: 'rgba(10, 10, 10, 0.95)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', width: '100%', left: 0, right: 0 }}>
      <div style={{ width: '100%', maxWidth: '1600px', margin: '0 auto', padding: '0 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', height: '64px', width: '100%', position: 'relative' }}>
          {/* Left: Brand - Fixed Position */}
          <div style={{ position: 'absolute', left: 0, flexShrink: 0 }}>
            <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none' }}>
              <div style={{ 
                width: 'clamp(24px, 4vw, 36px)', 
                height: 'clamp(24px, 4vw, 36px)', 
                borderRadius: '8px', 
                background: 'linear-gradient(135deg, #e50914 0%, #b81d24 100%)',
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(229, 9, 20, 0.3)',
                transition: 'transform 0.2s, box-shadow 0.2s'
              }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'scale(1.05)';
                  e.currentTarget.style.boxShadow = '0 6px 16px rgba(229, 9, 20, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(229, 9, 20, 0.3)';
                }}
              >
                <Award style={{ width: 'clamp(18px, 2.2vw, 24px)', height: 'clamp(18px, 2.2vw, 24px)', color: '#ffffff' }} />
              </div>
              <span 
                style={{ 
                  fontSize: 'clamp(14px, 2vw, 22px)',
                  fontWeight: '800',
                  color: '#ffffff',
                  fontFamily: 'Inter, sans-serif',
                  letterSpacing: '-0.03em',
                  lineHeight: 1
                }}
              >
                SasiHub
              </span>
            </Link>
          </div>

          {/* Center: Navigation - Desktop */}
          <div className="desktop-nav hide-scrollbar" style={{ display: 'flex', alignItems: 'center', gap: 'clamp(4px, 0.6vw, 8px)', justifyContent: 'center', width: '100%', overflowX: 'auto', overflowY: 'hidden', WebkitOverflowScrolling: 'touch' }}>
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                style={{ 
                  fontSize: 'clamp(11px, 1.1vw, 14px)',
                  fontWeight: '500',
                  color: isActive(item.href) ? '#fafafa' : '#a3a3a3',
                  fontFamily: 'Inter, sans-serif',
                  textDecoration: 'none',
                  transition: 'all 0.2s',
                  whiteSpace: 'nowrap',
                  padding: '6px 10px',
                  borderRadius: '6px',
                  backgroundColor: isActive(item.href) ? 'rgba(229, 9, 20, 0.2)' : 'transparent',
                  border: isActive(item.href) ? '1px solid rgba(229, 9, 20, 0.3)' : '1px solid transparent',
                  flexShrink: 0
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#fafafa';
                  if (!isActive(item.href)) {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = isActive(item.href) ? '#fafafa' : '#a3a3a3';
                  if (!isActive(item.href)) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* Center: Navigation - Mobile (Horizontally Scrollable) */}
          <div className="mobile-nav hide-scrollbar" style={{ display: 'flex', overflowX: 'auto', overflowY: 'hidden', gap: '8px', paddingBottom: '4px', flex: 1, marginLeft: '24px', WebkitOverflowScrolling: 'touch' }}>
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                style={{ 
                  fontSize: '12px',
                  fontWeight: '500',
                  color: isActive(item.href) ? '#fafafa' : '#a3a3a3',
                  fontFamily: 'Inter, sans-serif',
                  textDecoration: 'none',
                  transition: 'all 0.2s',
                  whiteSpace: 'nowrap',
                  padding: '6px 10px',
                  borderRadius: '6px',
                  backgroundColor: isActive(item.href) ? 'rgba(229, 9, 20, 0.2)' : 'transparent',
                  border: isActive(item.href) ? '1px solid rgba(229, 9, 20, 0.3)' : '1px solid transparent',
                  flexShrink: 0
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#fafafa';
                  if (!isActive(item.href)) {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = isActive(item.href) ? '#fafafa' : '#a3a3a3';
                  if (!isActive(item.href)) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
