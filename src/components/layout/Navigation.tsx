'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Home, 
  Award, 
  Timeline, 
  Film, 
  Tv, 
  Gamepad2, 
  Heart, 
  Search, 
  FolderOpen,
  X,
  Menu
} from 'lucide-react';

const navItems = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/masterpiece-vault', label: 'Masterpieces', icon: Award },
  { href: '/timeline', label: 'Journey', icon: Timeline },
  { href: '/movies', label: 'Movies', icon: Film },
  { href: '/anime', label: 'Anime', icon: Tv },
  { href: '/series', label: 'Series', icon: Tv },
  { href: '/games', label: 'Games', icon: Gamepad2 },
  { href: '/collections', label: 'Collections', icon: FolderOpen },
  { href: '/favorites', label: 'Favorites', icon: Heart },
  { href: '/search', label: 'Search', icon: Search },
];

export default function Navigation() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();

  // DEBUG LOG
  useEffect(() => {
    console.log('🔴 DEBUG: Navigation component mounted');
    console.log('🔴 DEBUG: Current pathname:', pathname);
  }, [pathname]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close drawer on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  return (
    <>
      {/* Desktop Navigation - DEBUG MODE: RED BACKGROUND */}
      <nav className={`hidden md:flex items-center justify-between px-8 py-4 fixed top-0 left-0 right-0 z-[9999] transition-all duration-300 pointer-events-auto bg-red-600 ${
        isScrolled 
          ? 'bg-red-800 backdrop-blur-2xl border-b border-white/5 shadow-xl' 
          : 'bg-red-600'
      }`}>
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/30 group-hover:shadow-purple-500/50 transition-all">
            <Award className="w-6 h-6 text-white" />
          </div>
          <span className="text-lg font-bold text-white tracking-tight group-hover:text-purple-400 transition-all text-3xl">The Archive of Sasidhar</span>
        </Link>

        <div className="flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all no-underline hover:no-underline text-white text-2xl ${
                  isActive
                    ? 'text-white bg-white/10 shadow-md'
                    : 'text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Mobile Navigation - DEBUG MODE: RED BACKGROUND */}
      <div className="md:hidden">
        {/* Mobile Header */}
        <div className={`flex items-center justify-between px-6 py-4 fixed top-0 left-0 right-0 z-[9999] transition-all duration-300 pointer-events-auto bg-red-600 ${
          isScrolled 
            ? 'bg-red-800 backdrop-blur-2xl border-b border-white/5 shadow-xl' 
            : 'bg-red-600'
        }`}>
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/30">
              <Award className="w-6 h-6 text-white" />
            </div>
            <span className="text-base font-bold text-white tracking-tight text-2xl">The Archive</span>
          </Link>

          <button
            onClick={() => setIsMobileMenuOpen(true)}
            className="p-2.5 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-all"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>

        {/* Full-Screen Drawer */}
        {isMobileMenuOpen && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-black/95 backdrop-blur-2xl z-[10000] transition-opacity duration-300 pointer-events-auto"
              onClick={() => setIsMobileMenuOpen(false)}
            />

            {/* Full-Screen Drawer */}
            <div className="fixed inset-0 bg-black z-[10001] overflow-y-auto pointer-events-auto">
              <div className="flex items-center justify-between p-6 border-b border-white/10">
                <span className="text-2xl font-bold text-white">Menu</span>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2.5 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-all"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="p-6 space-y-2">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-4 px-6 py-5 rounded-2xl text-xl font-semibold transition-all no-underline hover:no-underline text-white text-3xl ${
                        isActive
                          ? 'bg-white/10 text-white border border-white/10'
                          : 'text-white hover:bg-white/5'
                      }`}
                    >
                      <Icon className="w-7 h-7" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Spacer for fixed navigation */}
      <div className="h-20" />
    </>
  );
}
