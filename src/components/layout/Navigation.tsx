// Navigation component with responsive desktop/mobile views
// Desktop: Logo + centered navigation
// Mobile: Logo + hamburger menu with slide-down menu

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';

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
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Helper to check if a route is active (handles dynamic routes)
  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  const handleNavClick = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      <nav style={{ position: 'sticky', top: 0, zIndex: 50, backgroundColor: 'rgba(10, 10, 10, 0.98)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', width: '100%', left: 0, right: 0 }}>
        <div style={{ width: '100%', maxWidth: '1600px', margin: '0 auto', padding: '0 24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', height: '72px', width: '100%' }}>
            {/* Left: Brand */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start' }}>
              <Link 
                href="/" 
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

            {/* Right: Mobile Menu Button */}
            <div className="mobile-menu-button" style={{ display: 'none', alignItems: 'center', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '44px',
                  height: '44px',
                  backgroundColor: 'transparent',
                  border: 'none',
                  color: '#ffffff',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  borderRadius: '8px'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
                aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
              >
                {isMobileMenuOpen ? (
                  <X style={{ width: '24px', height: '24px' }} />
                ) : (
                  <Menu style={{ width: '24px', height: '24px' }} />
                )}
              </button>
            </div>

            {/* Right: Empty balancing space for desktop */}
            <div className="desktop-spacer" style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }} />
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="mobile-menu-overlay"
          style={{
            position: 'fixed',
            top: '72px',
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(10, 10, 10, 0.98)',
            backdropFilter: 'blur(20px)',
            zIndex: 49,
            display: 'none',
            flexDirection: 'column',
            padding: '24px',
            overflowY: 'auto'
          }}
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={handleNavClick}
              style={{
                display: 'block',
                padding: '16px 0',
                fontSize: '16px',
                fontWeight: '500',
                color: isActive(item.href) ? '#a855f7' : '#ffffff',
                fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
                textDecoration: 'none',
                transition: 'all 0.2s',
                borderBottom: '1px solid rgba(255, 255, 255, 0.05)'
              }}
              onMouseEnter={(e) => {
                if (!isActive(item.href)) {
                  e.currentTarget.style.color = '#a855f7';
                  e.currentTarget.style.paddingLeft = '8px';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive(item.href)) {
                  e.currentTarget.style.color = '#ffffff';
                  e.currentTarget.style.paddingLeft = '0';
                }
              }}
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
