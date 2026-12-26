'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Database, 
  Plus, 
  Upload, 
  Folder, 
  Heart, 
  Sparkles, 
  Clock, 
  Music, 
  Image, 
  Download, 
  History, 
  Settings, 
  Menu, 
  X,
  ChevronRight
} from 'lucide-react';

const navItems = [
  { icon: LayoutDashboard, label: 'Overview', href: '/admin/overview' },
  { icon: Database, label: 'Media Library', href: '/admin/library' },
  { icon: Plus, label: 'Add Item', href: '/admin/add' },
  { icon: Upload, label: 'Bulk Import', href: '/admin/bulk-import' },
  { icon: Folder, label: 'Collections', href: '/admin/collections' },
  { icon: Heart, label: 'Favorites', href: '/admin/favorites' },
  { icon: Sparkles, label: 'Masterpieces', href: '/admin/masterpieces' },
  { icon: Clock, label: 'Watch History', href: '/admin/history' },
  { icon: Music, label: 'Music', href: '/admin/music' },
  { icon: Image, label: 'Artwork', href: '/admin/artwork' },
  { icon: Download, label: 'Import/Export', href: '/admin/import-export' },
  { icon: History, label: 'Activity', href: '/admin/activity' },
  { icon: Settings, label: 'Settings', href: '/admin/settings' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#0a0a0a' }}>
      {/* Desktop Sidebar */}
      <aside style={{
        width: '260px',
        backgroundColor: '#0f172a',
        borderRight: '1px solid #1e293b',
        display: 'none',
        flexDirection: 'column',
        position: 'fixed',
        left: 0,
        top: 0,
        bottom: 0,
        zIndex: 40,
        '@media (min-width: 1024px)': {
          display: 'flex',
        },
      }}>
        {/* Logo */}
        <div style={{
          padding: '24px',
          borderBottom: '1px solid #1e293b',
        }}>
          <h1 style={{
            fontSize: '20px',
            fontWeight: 'bold',
            color: '#10b981',
            margin: 0,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}>
            <Database style={{ width: '24px', height: '24px' }} />
            SasiHub Admin
          </h1>
        </div>

        {/* Navigation */}
        <nav style={{
          flex: 1,
          padding: '16px',
          overflowY: 'auto',
        }}>
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px',
                  borderRadius: '8px',
                  color: isActive ? '#10b981' : '#94a3b8',
                  textDecoration: 'none',
                  marginBottom: '4px',
                  backgroundColor: isActive ? 'rgba(16, 185, 129, 0.1)' : 'transparent',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = '#1e293b';
                    e.currentTarget.style.color = '#ffffff';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.color = '#94a3b8';
                  }
                }}
              >
                <item.icon style={{ width: '20px', height: '20px' }} />
                <span style={{ fontSize: '14px', fontWeight: 500 }}>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Mobile Header */}
      <header style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: '64px',
        backgroundColor: '#0f172a',
        borderBottom: '1px solid #1e293b',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 16px',
        zIndex: 50,
        '@media (min-width: 1024px)': {
          display: 'none',
        },
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}>
          <Database style={{ width: '24px', height: '24px', color: '#10b981' }} />
          <span style={{
            fontSize: '18px',
            fontWeight: 'bold',
            color: '#10b981',
          }}>
            SasiHub Admin
          </span>
        </div>

        <button
          onClick={() => setIsMobileMenuOpen(true)}
          style={{
            backgroundColor: 'transparent',
            border: 'none',
            color: '#ffffff',
            cursor: 'pointer',
            padding: '8px',
          }}
        >
          <Menu style={{ width: '24px', height: '24px' }} />
        </button>
      </header>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div
          onClick={() => setIsMobileMenuOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            zIndex: 60,
          }}
        />
      )}

      {/* Mobile Menu */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        bottom: 0,
        width: '280px',
        backgroundColor: '#0f172a',
        borderRight: '1px solid #1e293b',
        zIndex: 70,
        transform: isMobileMenuOpen ? 'translateX(0)' : 'translateX(-100%)',
        transition: 'transform 0.3s ease',
        display: 'flex',
        flexDirection: 'column',
        '@media (min-width: 1024px)': {
          display: 'none',
        },
      }}>
        {/* Mobile Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '24px',
          borderBottom: '1px solid #1e293b',
        }}>
          <h1 style={{
            fontSize: '20px',
            fontWeight: 'bold',
            color: '#10b981',
            margin: 0,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}>
            <Database style={{ width: '24px', height: '24px' }} />
            Admin
          </h1>
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            style={{
              backgroundColor: 'transparent',
              border: 'none',
              color: '#ffffff',
              cursor: 'pointer',
              padding: '8px',
            }}
          >
            <X style={{ width: '24px', height: '24px' }} />
          </button>
        </div>

        {/* Mobile Navigation */}
        <nav style={{
          flex: 1,
          padding: '16px',
          overflowY: 'auto',
        }}>
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px',
                  borderRadius: '8px',
                  color: isActive ? '#10b981' : '#94a3b8',
                  textDecoration: 'none',
                  marginBottom: '4px',
                  backgroundColor: isActive ? 'rgba(16, 185, 129, 0.1)' : 'transparent',
                  transition: 'all 0.2s',
                }}
              >
                <item.icon style={{ width: '20px', height: '20px' }} />
                <span style={{ fontSize: '14px', fontWeight: 500 }}>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Main Content */}
      <main style={{
        flex: 1,
        marginLeft: 0,
        paddingTop: '64px',
        '@media (min-width: 1024px)': {
          marginLeft: '260px',
          paddingTop: 0,
        },
      }}>
        {children}
      </main>
    </div>
  );
}
