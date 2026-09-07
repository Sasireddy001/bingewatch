'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, Award, Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const navItems = [
  { href: '/', label: 'Home' },
  { href: '/masterpiece-vault', label: 'Masterpieces' },
  { href: '/movies', label: 'Movies' },
  { href: '/anime', label: 'Anime' },
  { href: '/series', label: 'Series' },
  { href: '/collections', label: 'Collections' },
  { href: '/search', label: 'Search' },
  { href: '/favorites', label: 'Favorites' },
];

export default function Navigation() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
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
  }, [isMobile, mobileMenuOpen]);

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
    <nav className="sticky top-0 z-[var(--z-sticky)] bg-[var(--bg-primary)]/95 backdrop-blur-xl border-b border-[var(--border-primary)]">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left: Brand */}
          <div className="flex-shrink-0">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[var(--color-primary-500)] to-[var(--color-accent-500)] flex items-center justify-center group-hover:scale-105 transition-transform duration-[var(--transition-base)]">
                <Award className="w-6 h-6 text-[var(--text-primary)]" />
              </div>
              <span 
                className="text-xl font-bold text-[var(--text-primary)] tracking-tight"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                The Archive
              </span>
            </Link>
          </div>

          {/* Center: Navigation - Desktop Only */}
          {!isMobile && (
            <div className="flex items-center" style={{ gap: 'var(--space-6)' }}>
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-sm font-medium transition-colors duration-[var(--transition-base)] whitespace-nowrap"
                  style={{ 
                    color: pathname === item.href ? 'var(--text-primary)' : 'var(--text-secondary)',
                    fontFamily: 'var(--font-body)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = 'var(--text-primary)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = pathname === item.href ? 'var(--text-primary)' : 'var(--text-secondary)';
                  }}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          )}

          {/* Right: Search & Mobile Menu */}
          <div className="flex items-center gap-4">
            {/* Search - Desktop Only */}
            {!isMobile && (
              <Link
                href="/search"
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--bg-secondary)] hover:bg-[var(--bg-elevated)] border border-[var(--border-primary)] hover:border-[var(--border-secondary)] transition-all duration-[var(--transition-base)]"
              >
                <Search className="w-4 h-4 text-[var(--text-secondary)]" />
                <span 
                  className="text-sm font-medium text-[var(--text-secondary)]"
                  style={{ fontFamily: 'var(--font-body)' }}
                >
                  Search
                </span>
              </Link>
            )}

            {/* Mobile Menu Button - Mobile Only */}
            {isMobile && (
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="p-2 rounded-lg hover:bg-[var(--bg-secondary)] transition-colors"
              >
                <Menu className="w-6 h-6 text-[var(--text-primary)]" />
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
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
              onClick={() => setMobileMenuOpen(false)}
            />

            {/* Menu Overlay */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 right-0 w-full max-w-sm bg-[var(--bg-primary)] z-50 shadow-2xl"
            >
              {/* Close Button */}
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="absolute top-6 right-6 p-2 rounded-full bg-[var(--bg-secondary)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <X className="w-6 h-6 text-[var(--text-primary)]" />
              </button>

              {/* Menu Content */}
              <div className="h-full flex flex-col justify-center px-8">
                {/* Brand */}
                <div className="mb-12">
                  <h2 
                    className="text-3xl font-bold text-[var(--text-primary)] mb-2"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    The Archive
                  </h2>
                  <p className="text-[var(--text-secondary)] text-sm">Your personal entertainment collection</p>
                </div>

                {/* Navigation Items */}
                <div className="flex flex-col gap-2">
                  {navItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-2xl font-medium py-4 transition-colors"
                      style={{ 
                        color: pathname === item.href ? 'var(--color-primary-500)' : 'var(--text-primary)',
                        fontFamily: 'var(--font-heading)'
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
