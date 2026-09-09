'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, Award, Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const primaryNavItems = [
  { href: '/', label: 'Home' },
  { href: '/masterpiece-vault', label: 'Masterpieces' },
  { href: '/movies', label: 'Movies' },
  { href: '/anime', label: 'Anime' },
  { href: '/series', label: 'Series' },
];

const secondaryNavItems = [
  { href: '/games', label: 'Games' },
  { href: '/music', label: 'Music' },
  { href: '/collections', label: 'Collections' },
  { href: '/favorites', label: 'Favorites' },
  { href: '/search', label: 'Search' },
  { href: '/admin', label: 'Admin' },
];

const allNavItems = [...primaryNavItems, ...secondaryNavItems];

export default function Navigation() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Helper to check if a route is active (handles dynamic routes)
  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Close mobile menu when switching to desktop
  useEffect(() => {
    if (!isMobile && mobileMenuOpen) {
      setMobileMenuOpen(false);
    }
  }, [isMobile, mobileMenuOpen, setMobileMenuOpen]);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  return (
    <nav style={{ position: 'sticky', top: 0, zIndex: 50, backgroundColor: 'rgba(10, 10, 10, 0.95)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255, 255, 255, 0.1)' }}>
      <div style={{ width: '100%', maxWidth: '100rem', margin: '0 auto', padding: '0 12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '64px' }}>
          {/* Left: Brand */}
          <div style={{ flexShrink: 0 }}>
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

          {/* Center: Navigation - Desktop Only */}
          {!isMobile && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(8px, 1.5vw, 24px)' }}>
              {allNavItems.map((item) => (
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
                    padding: '4px 8px',
                    borderRadius: '6px',
                    backgroundColor: isActive(item.href) ? 'rgba(229, 9, 20, 0.2)' : 'transparent',
                    border: isActive(item.href) ? '1px solid rgba(229, 9, 20, 0.3)' : '1px solid transparent'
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
          )}

          {/* Center: Primary Navigation - Mobile Only */}
          {isMobile && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {primaryNavItems.map((item) => (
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
                    padding: '4px 8px',
                    borderRadius: '6px',
                    backgroundColor: isActive(item.href) ? 'rgba(229, 9, 20, 0.2)' : 'transparent',
                    border: isActive(item.href) ? '1px solid rgba(229, 9, 20, 0.3)' : '1px solid transparent'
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
          )}

          {/* Right: Mobile Menu */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {/* Mobile Menu Button - Mobile Only */}
            {isMobile && (
              <button
                onClick={() => setMobileMenuOpen(true)}
                style={{ padding: '8px', borderRadius: '8px', backgroundColor: 'transparent', border: 'none', cursor: 'pointer', transition: 'background-color 0.2s' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <Menu style={{ width: '24px', height: '24px', color: '#fafafa' }} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Premium Full-Screen Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(4px)', zIndex: 50 }}
              onClick={() => setMobileMenuOpen(false)}
            />

            {/* Menu Overlay */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              style={{ position: 'fixed', top: 0, bottom: 0, right: 0, width: '100%', maxWidth: '24rem', backgroundColor: '#0a0a0a', zIndex: 50, boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }}
            >
              {/* Close Button */}
              <button
                onClick={() => setMobileMenuOpen(false)}
                style={{ position: 'absolute', top: '24px', right: '24px', padding: '8px', borderRadius: '50%', backgroundColor: 'rgba(255, 255, 255, 0.05)', border: 'none', cursor: 'pointer', transition: 'background-color 0.2s' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                }}
              >
                <X style={{ width: '24px', height: '24px', color: '#fafafa' }} />
              </button>

              {/* Menu Content */}
              <div style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 32px' }}>
                {/* Brand */}
                <div style={{ marginBottom: '48px' }}>
                  <h2 
                    style={{ 
                      fontSize: '42px',
                      fontWeight: '800',
                      color: '#ffffff',
                      marginBottom: '8px',
                      fontFamily: 'Inter, sans-serif',
                      letterSpacing: '-0.03em',
                      lineHeight: 1
                    }}
                  >
                    SasiHub
                  </h2>
                  <p style={{ color: '#a3a3a3', fontSize: '14px', fontFamily: 'Inter, sans-serif', fontWeight: '400' }}>Your personal entertainment collection</p>
                </div>

                {/* Navigation Items */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {/* Primary Items */}
                  {primaryNavItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      style={{ 
                        fontSize: '24px',
                        fontWeight: '500',
                        padding: '16px 20px',
                        color: isActive(item.href) ? '#fafafa' : '#a3a3a3',
                        fontFamily: 'Inter, sans-serif',
                        textDecoration: 'none',
                        transition: 'all 0.2s',
                        borderRadius: '12px',
                        backgroundColor: isActive(item.href) ? 'rgba(229, 9, 20, 0.2)' : 'transparent',
                        border: isActive(item.href) ? '1px solid rgba(229, 9, 20, 0.3)' : '1px solid transparent'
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

                  {/* Separator */}
                  <div style={{ height: '1px', backgroundColor: 'rgba(255, 255, 255, 0.1)', margin: '8px 0' }} />

                  {/* Secondary Items */}
                  {secondaryNavItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      style={{ 
                        fontSize: '20px',
                        fontWeight: '400',
                        padding: '12px 20px',
                        color: isActive(item.href) ? '#fafafa' : '#a3a3a3',
                        fontFamily: 'Inter, sans-serif',
                        textDecoration: 'none',
                        transition: 'all 0.2s',
                        borderRadius: '12px',
                        backgroundColor: isActive(item.href) ? 'rgba(229, 9, 20, 0.2)' : 'transparent',
                        border: isActive(item.href) ? '1px solid rgba(229, 9, 20, 0.3)' : '1px solid transparent'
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
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </nav>
  );
}
