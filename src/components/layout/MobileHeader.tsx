'use client';

import { Award, Search } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function MobileHeader() {
  const pathname = usePathname();

  return (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 50,
      backgroundColor: 'rgba(10, 10, 10, 0.95)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
      height: '44px', // iOS standard header height
      paddingTop: 'env(safe-area-inset-top, 0px)', // iOS safe area
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '100%',
        padding: '0 16px',
        maxWidth: '100%',
      }}>
        {/* Left: Brand */}
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
          <div style={{ 
            width: '28px', 
            height: '28px', 
            borderRadius: '6px', 
            background: 'linear-gradient(135deg, #e50914 0%, #b81d24 100%)',
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(229, 9, 20, 0.3)',
          }}>
            <Award style={{ width: '16px', height: '16px', color: '#ffffff' }} />
          </div>
          <span 
            style={{ 
              fontSize: '16px',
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

        {/* Right: Search */}
        <Link 
          href="/search"
          style={{
            minHeight: '44px',
            minWidth: '44px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ffffff',
            textDecoration: 'none',
          }}
          aria-label="Search"
        >
          <Search style={{ width: '20px', height: '20px' }} />
        </Link>
      </div>
    </header>
  );
}
