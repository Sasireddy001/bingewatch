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
  BarChart3, 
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
  { href: '/games', label: 'Games', icon: Gamepad2 },
  { href: '/favorites', label: 'Favorites', icon: Heart },
  { href: '/search', label: 'Search', icon: Search },
  { href: '/statistics', label: 'Statistics', icon: BarChart3 },
  { href: '/collections', label: 'Collections', icon: FolderOpen },
];

export default function Navigation() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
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
      {/* Desktop Navigation - Premium Glass Navbar */}
      <nav className={`hidden md:flex items-center justify-between px-8 py-4 fixed top-0 left-0 right-0 z-[1030] transition-all duration-300 ${
        isScrolled 
          ? 'bg-black/90 backdrop-blur-xl border-b border-white/10' 
          : 'bg-gradient-to-b from-black/80 to-transparent'
      }`}>
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/20 group-hover:shadow-purple-500/40 transition-all">
            <Award className="w-6 h-6 text-white" />
          </div>
          <span className="text-lg font-bold text-white tracking-tight group-hover:text-purple-400 transition-colors">The Archive</span>
        </Link>

        <div className="flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-white/10 text-white shadow-lg'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Mobile Navigation - Premium Full-Screen Drawer */}
      <div className="md:hidden">
        {/* Mobile Header */}
        <div className={`flex items-center justify-between px-6 py-4 fixed top-0 left-0 right-0 z-[1030] transition-all duration-300 ${
          isScrolled 
            ? 'bg-black/90 backdrop-blur-xl border-b border-white/10' 
            : 'bg-gradient-to-b from-black/80 to-transparent'
        }`}>
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/20">
              <Award className="w-6 h-6 text-white" />
            </div>
            <span className="text-lg font-bold text-white tracking-tight">The Archive</span>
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
              className="fixed inset-0 bg-black/95 backdrop-blur-xl z-[1040] transition-opacity duration-300"
              onClick={() => setIsMobileMenuOpen(false)}
            />

            {/* Full-Screen Drawer */}
            <div className="fixed inset-0 bg-black z-[1050] overflow-y-auto">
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
                      className={`flex items-center gap-4 px-6 py-5 rounded-2xl text-xl font-semibold transition-all ${
                        isActive
                          ? 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-white border border-purple-500/30'
                          : 'text-gray-400 hover:text-white hover:bg-white/5'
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
      <div className="h-24" />
    </>
  );
}
