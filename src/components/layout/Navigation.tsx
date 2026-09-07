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
      {/* Desktop Navigation - Modern Premium */}
      <nav className={`hidden md:flex items-center justify-between px-8 py-4 fixed top-0 left-0 right-0 z-[9999] transition-all duration-300 ${
        isScrolled 
          ? 'bg-white/90 backdrop-blur-xl border-b border-gray-200 shadow-lg' 
          : 'bg-transparent'
      }`}>
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400 flex items-center justify-center shadow-xl shadow-purple-500/30 group-hover:shadow-purple-500/50 transition-all group-hover:scale-105">
            <Award className="w-7 h-7 text-white" />
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-500 bg-clip-text text-transparent tracking-tight whitespace-nowrap">The Archive</span>
        </Link>

        <div className="flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all relative group ${
                  isActive
                    ? 'text-white bg-gradient-to-r from-purple-600 to-pink-500 shadow-lg shadow-purple-500/30'
                    : 'text-gray-700 hover:text-purple-600 hover:bg-purple-50'
                }`}
                style={{ textDecoration: 'none' }}
              >
                <Icon className="w-4 h-4" />
                <span className="whitespace-nowrap">{item.label}</span>
                {!isActive && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-purple-600 to-pink-500 scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Mobile Navigation - Modern Premium */}
      <div className="md:hidden">
        {/* Mobile Header */}
        <div className={`flex items-center justify-between px-6 py-4 fixed top-0 left-0 right-0 z-[9999] transition-all duration-300 ${
          isScrolled 
            ? 'bg-white/90 backdrop-blur-xl border-b border-gray-200 shadow-lg' 
            : 'bg-transparent'
        }`}>
          <Link href="/" className="flex items-center gap-3 flex-shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400 flex items-center justify-center shadow-lg shadow-purple-500/30">
              <Award className="w-6 h-6 text-white" />
            </div>
            <span className="text-lg font-bold bg-gradient-to-r from-purple-600 to-pink-500 bg-clip-text text-transparent whitespace-nowrap">The Archive</span>
          </Link>

          <button
            onClick={() => setIsMobileMenuOpen(true)}
            className="p-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 transition-all flex-shrink-0"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>

        {/* Full-Screen Drawer */}
        {isMobileMenuOpen && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-xl z-[100000] pointer-events-auto"
              onClick={() => setIsMobileMenuOpen(false)}
            />

            {/* Full-Screen Drawer */}
            <div className="fixed inset-0 bg-white z-[100001] overflow-y-auto pointer-events-auto flex flex-col">
              <div className="flex items-center justify-between p-6 border-b border-gray-200 flex-shrink-0">
                <span className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-500 bg-clip-text text-transparent">Menu</span>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-3 rounded-xl bg-gray-100 text-gray-700 hover:bg-gray-200 transition-all"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="p-6 space-y-2 flex-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-4 px-6 py-4 rounded-2xl text-lg font-semibold transition-all ${
                        isActive
                          ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-lg shadow-purple-500/30'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                      style={{ textDecoration: 'none' }}
                    >
                      <Icon className="w-6 h-6" />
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
