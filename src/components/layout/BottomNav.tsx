'use client';

import { Home, Clapperboard, Gamepad2, Music, Heart } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function BottomNav() {
  const pathname = usePathname();

  const navItems = [
    { href: '/', icon: Home, label: 'Home' },
    { href: '/movies', icon: Clapperboard, label: 'Movies' },
    { href: '/anime', icon: Clapperboard, label: 'Anime' },
    { href: '/games', icon: Gamepad2, label: 'Games' },
    { href: '/music', icon: Music, label: 'Music' },
    { href: '/favorites', icon: Heart, label: 'Favorites' },
  ];

  return (
    <nav style={{
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      height: '64px',
      backgroundColor: 'rgba(10, 10, 10, 0.95)',
      backdropFilter: 'blur(20px)',
      borderTop: '1px solid rgba(255, 255, 255, 0.1)',
      display: 'flex',
      justifyContent: 'space-around',
      alignItems: 'center',
      padding: '0 16px',
      zIndex: 1000,
    }}>
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
        
        return (
          <Link
            key={item.href}
            href={item.href}
            style={{
              minHeight: '48px',
              minWidth: '48px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px',
              padding: '8px 12px',
              color: isActive ? '#a855f7' : '#737373',
              textDecoration: 'none',
              fontSize: '12px',
              fontFamily: 'Inter, sans-serif',
              fontWeight: '500',
              transition: 'color 0.2s ease',
            }}
          >
            <Icon style={{ width: '24px', height: '24px' }} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
