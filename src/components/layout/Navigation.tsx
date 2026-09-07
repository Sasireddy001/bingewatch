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
      {/* Desktop Navigation - Netflix/Linear Style */}
      <nav className={`hidden md:flex items-center justify-between px-8 py-3 fixed top-0 left-0 right-0 z-[1030] transition-all duration-300 ${
        isScrolled 
          ? 'bg-black/95 backdrop-blur-2xl border-b border-white/5' 
          : 'bg-gradient-to-b from-black/80 to-transparent'
      }`}>
        <Link href="/" className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
            <Award className="w-5 h-5 text-white" />
          </div>
          <span className="text-base font-bold text-white tracking-tight">The Archive</span>
        </Link>

        <div className="flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Mobile Navigation - Full-Screen Drawer */}
      <div className="md:hidden">
        {/* Mobile Header */}
        <div className={`flex items-center justify-between px-6 py-3 fixed top-0 left-0 right-0 z-[1030] transition-all duration-300 ${
          isScrolled 
            ? 'bg-black/95 backdrop-blur-2xl border-b border-white/5' 
            : 'bg-gradient-to-b from-black/80 to-transparent'
        }`}>
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
              <Award className="w-5 h-5 text-white" />
            </div>
            <span className="text-base font-bold text-white tracking-tight">The Archive</span>
          </Link>

          <button
            onClick={() => setIsMobileMenuOpen(true)}
            className="p-2 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-all"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>

        {/* Full-Screen Drawer */}
        {isMobileMenuOpen && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-black/95 backdrop-blur-2xl z-[1040] transition-opacity duration-300"
              onClick={() => setIsMobileMenuOpen(false)}
            />

            {/* Full-Screen Drawer */}
            <div className="fixed inset-0 bg-black z-[1050] overflow-y-auto">
              <div className="flex items-center justify-between p-6 border-b border-white/10">
                <span className="text-xl font-bold text-white">Menu</span>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-4 px-6 py-4 rounded-xl text-lg font-medium transition-all ${
                        isActive
                          ? 'bg-white/10 text-white'
                          : 'text-gray-400 hover:text-white hover:bg-white/5'
                      }`}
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
