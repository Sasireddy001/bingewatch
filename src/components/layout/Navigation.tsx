// Navigation component with responsive desktop/mobile views
// Desktop: Logo + centered navigation
// Mobile: Logo + horizontal scroll navigation in same row

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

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
    // For /admin, only match exactly, not /admin/edit, /admin/overview, etc.
    if (href === '/admin') return pathname === '/admin';
    return pathname.startsWith(href);
  };

  return (
    <nav style={{ position: 'sticky', top: 0, zIndex: 50, backgroundColor: 'rgba(10, 10, 10, 0.98)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', width: '100%', maxWidth: '100%', left: 0, right: 0, overflowX: 'hidden' }}>
      <div style={{ width: '100%', maxWidth: '100%', margin: '0 auto', padding: '0 24px', overflowX: 'hidden' }}>
        <div className="nav-grid" style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', height: '72px', width: '100%', maxWidth: '100%', overflowX: 'hidden' }}>
          {/* Left: Brand */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start' }}>
            <Link
              href="/"
              aria-label="SasiHub Home"
              style={{
                display: 'flex',
                alignItems: 'center',
                textDecoration: 'none',
                transition: 'all 0.2s ease',
                gap: '8px'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = '0.9';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = '1';
              }}
            >
              {/* Stylized S mark - elegant geometric design */}
              <svg 
                width="28" 
                height="28" 
                viewBox="0 0 28 28" 
                fill="none" 
                xmlns="http://www.w3.org/2000/svg"
                style={{ flexShrink: 0 }}
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#a855f7" />
                    <stop offset="100%" stopColor="#ec4899" />
                  </linearGradient>
                </defs>
                <path 
                  d="M7 4 L7 12 L12 12 M7 12 L7 20 M12 7 L12 15 L17 15 M12 15 L12 18" 
                  stroke="url(#logoGradient)" 
                  strokeWidth="2.2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />
                <circle 
                  cx="14" 
                  cy="14" 
                  r="10" 
                  stroke="url(#logoGradient)" 
                  strokeWidth="1.5" 
                  opacity="0.3"
                />
              </svg>
              
              {/* SasiHub wordmark */}
              <span 
                className="desktop-wordmark"
                style={{ 
                  fontSize: '20px',
                  fontWeight: '700',
                  color: '#ffffff',
                  fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
                  letterSpacing: '-0.01em',
                  lineHeight: 1,
                  textTransform: 'none'
                }}
              >
                <span style={{ color: '#fafafa' }}>Sasi</span><span style={{ color: '#a855f7' }}>Hub</span>
              </span>
            </Link>
          </div>

          {/* Center: Navigation - Desktop */}
          <div className="desktop-nav hide-scrollbar" style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center', overflowX: 'auto', overflowY: 'hidden', WebkitOverflowScrolling: 'touch' }}>
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-label={`Navigate to ${item.label}`}
                aria-current={isActive(item.href) ? 'page' : undefined}
                style={{ 
                  fontSize: '13px',
                  fontWeight: '500',
                  color: isActive(item.href) ? '#fafafa' : '#a3a3a3',
                  fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
                  textDecoration: 'none',
                  transition: 'all 0.2s',
                  whiteSpace: 'nowrap',
                  padding: '8px 14px',
                  borderRadius: '6px',
                  backgroundColor: isActive(item.href) ? 'rgba(229, 9, 20, 0.15)' : 'transparent',
                  border: isActive(item.href) ? '1px solid rgba(229, 9, 20, 0.25)' : '1px solid transparent',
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

          {/* Center: Mobile Navigation - Horizontal scroll in same row */}
          <div className="mobile-nav hide-scrollbar" style={{ display: 'none', alignItems: 'center', gap: '6px', overflowX: 'auto', overflowY: 'hidden', WebkitOverflowScrolling: 'touch', justifyContent: 'flex-start', minWidth: 0, width: '100%' }}>
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-label={`Navigate to ${item.label}`}
                aria-current={isActive(item.href) ? 'page' : undefined}
                style={{ 
                  fontSize: '12px',
                  fontWeight: '500',
                  color: isActive(item.href) ? '#fafafa' : '#a3a3a3',
                  fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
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
            {/* Trailing spacer to ensure last item can scroll fully into view */}
            <div style={{ width: '24px', flexShrink: 0 }} />
          </div>

          {/* Right: Empty balancing space for desktop */}
          <div className="desktop-spacer" style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }} />
        </div>
      </div>
    </nav>
  );
}
