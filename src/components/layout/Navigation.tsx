'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, Award, Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';

const navItems = [
  { href: '/', label: 'Home' },
  { href: '/masterpiece-vault', label: 'Masterpieces' },
  { href: '/movies', label: 'Movies' },
  { href: '/anime', label: 'Anime' },
  { href: '/series', label: 'Series' },
  { href: '/games', label: 'Games' },
  { href: '/collections', label: 'Collections' },
  { href: '/timeline', label: 'Journey' },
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

  return (
    <nav className="sticky top-0 z-[var(--z-sticky)] bg-[var(--bg-primary)]/95 backdrop-blur-xl border-b border-[var(--border-primary)]">
      <div className="max-w-[var(--container-xl)] mx-auto px-4 sm:px-6 lg:px-8">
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
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-lg hover:bg-[var(--bg-secondary)] transition-colors"
              >
                {mobileMenuOpen ? (
                  <X className="w-6 h-6 text-[var(--text-primary)]" />
                ) : (
                  <Menu className="w-6 h-6 text-[var(--text-primary)]" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Mobile Menu - Mobile Only */}
        {isMobile && mobileMenuOpen && (
          <div className="border-t border-[var(--border-primary)] py-4">
            <div className="flex flex-col gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-3 rounded-lg transition-colors"
                  style={{ 
                    backgroundColor: pathname === item.href ? 'var(--bg-secondary)' : 'transparent',
                    color: pathname === item.href ? 'var(--text-primary)' : 'var(--text-secondary)',
                    fontFamily: 'var(--font-body)'
                  }}
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/search"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-3 rounded-lg flex items-center gap-2 text-[var(--text-secondary)]"
                style={{ fontFamily: 'var(--font-body)' }}
              >
                <Search className="w-4 h-4" />
                Search
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
