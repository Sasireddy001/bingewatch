'use client';

import { Home, Clapperboard, Heart, User } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function BottomNav() {
  const pathname = usePathname();

  // High-end app standard: 3-5 items max
  const navItems = [
    { href: '/', icon: Home, label: 'Home' },
    { href: '/movies', icon: Clapperboard, label: 'Movies' },
    { href: '/favorites', icon: Heart, label: 'Favorites' },
  ];

  return (
    <nav style={{
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      height: '56px', // Material Design standard (56dp)
      backgroundColor: 'rgba(10, 10, 10, 0.95)',
      backdropFilter: 'blur(20px)',
      borderTop: '1px solid rgba(255, 255, 255, 0.1)',
      display: 'flex',
      justifyContent: 'space-around',
      alignItems: 'center',
      padding: '0 8px',
      zIndex: 1000,
      paddingBottom: 'env(safe-area-inset-bottom, 0px)', // iOS safe area
    }}>
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
        
        return (
          <Link
            key={item.href}
            href={item.href}
            style={{
              minHeight: '48px', // WCAG AAA minimum
              minWidth: '48px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px',
              padding: '8px 12px',
              color: isActive ? '#a855f7' : '#737373',
              textDecoration: 'none',
              fontSize: '11px', // Smaller for mobile (Instagram style)
              fontFamily: 'Inter, sans-serif',
              fontWeight: isActive ? '600' : '500',
              transition: 'color 0.2s ease, transform 0.1s ease',
            }}
            aria-label={item.label}
            aria-current={isActive ? 'page' : undefined}
          >
            <div style={{ 
              width: '24px', 
              height: '24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Icon 
                style={{ 
                  width: '24px', 
                  height: '24px',
                  fill: isActive ? '#a855f7' : 'none',
                }} 
              />
            </div>
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
