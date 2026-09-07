'use client';

import Link from 'next/link';
import { Film, Tv, Gamepad2, Heart, BarChart3, Search, Menu, X, Home, Plus, Folder } from 'lucide-react';
import { useState } from 'react';

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navItems = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/movies', label: 'Movies', icon: Film },
    { href: '/anime', label: 'Anime', icon: Tv },
    { href: '/series', label: 'Series', icon: Tv },
    { href: '/games', label: 'Games', icon: Gamepad2 },
    { href: '/collections', label: 'Collections', icon: Folder },
    { href: '/favorites', label: 'Favorites', icon: Heart },
    { href: '/statistics', label: 'Statistics', icon: BarChart3 },
    { href: '/admin', label: 'Admin', icon: Plus },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
              <Film className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-white hidden sm:block">
              The Archive of Sasidhar
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-gray-300 hover:text-white transition-colors flex items-center gap-2"
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Search */}
          <div className="hidden md:flex items-center gap-4">
            <Link href="/search" className="text-gray-300 hover:text-white transition-colors">
              <Search className="w-5 h-5" />
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden text-white"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden glass border-t border-white/10">
          <nav className="container mx-auto px-4 py-4 flex flex-col gap-4">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-gray-300 hover:text-white transition-colors flex items-center gap-2 py-2"
                onClick={() => setIsMenuOpen(false)}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </Link>
            ))}
            <Link
              href="/search"
              className="text-gray-300 hover:text-white transition-colors flex items-center gap-2 py-2"
              onClick={() => setIsMenuOpen(false)}
            >
              <Search className="w-5 h-5" />
              Search
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
