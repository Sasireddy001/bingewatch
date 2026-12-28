'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AuthProvider } from '@/contexts/AuthContext';
import AdminProtection from '@/components/admin/AdminProtection';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';

const navItems = [
  { label: 'Overview', href: '/admin/overview' },
  { label: 'Media Library', href: '/admin/library' },
  { label: 'Add Item', href: '/admin/add' },
  { label: 'Hero Section', href: '/admin/hero' },
  { label: 'Music', href: '/admin/music' },
  { label: 'Games', href: '/admin/games' },
  { label: 'Bulk Import', href: '/admin/bulk-import' },
  { label: 'Collections', href: '/admin/collections' },
  { label: 'Favorites', href: '/admin/favorites' },
  { label: 'Masterpieces', href: '/admin/masterpieces' },
  { label: 'Watch History', href: '/admin/history' },
  { label: 'Import/Export', href: '/admin/import-export' },
  { label: 'Activity', href: '/admin/activity' },
  { label: 'Settings', href: '/admin/settings' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <>
      <style jsx global>{`
        @media (max-width: 768px) {
          .desktop-sidebar {
            display: none !important;
          }
          .mobile-header {
            display: flex !important;
          }
          .mobile-overlay {
            display: block !important;
          }
          .mobile-sidebar {
            display: flex !important;
          }
          main {
            padding-top: 60px !important;
            padding-left: 16px !important;
            padding-right: 16px !important;
          }
        }
      `}</style>
      <AuthProvider>
        <AdminProtection>
          <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#0a0a0a' }}>
            {/* Mobile Header */}
            <div style={{
              display: 'none',
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              backgroundColor: 'rgba(10, 10, 10, 0.98)',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              padding: '16px',
              zIndex: 1000,
              alignItems: 'center',
              justifyContent: 'space-between',
            }} className="mobile-header">
              <span style={{ fontSize: '16px', fontWeight: '600', color: '#ffffff', fontFamily: 'Inter, sans-serif' }}>
                Admin Panel
              </span>
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                style={{
                  backgroundColor: 'transparent',
                  border: 'none',
                  color: '#ffffff',
                  cursor: 'pointer',
                  padding: '8px',
                }}
              >
                {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>

            {/* Mobile Menu Overlay */}
            {isMobileMenuOpen && (
              <div
                onClick={() => setIsMobileMenuOpen(false)}
                style={{
                  position: 'fixed',
                  inset: 0,
                  backgroundColor: 'rgba(0, 0, 0, 0.5)',
                  zIndex: 999,
                  display: 'none',
                }}
                className="mobile-overlay"
              />
            )}

            {/* Mobile Sidebar */}
            <div
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                bottom: 0,
                width: '280px',
                backgroundColor: 'rgba(10, 10, 10, 0.98)',
                borderRight: '1px solid rgba(255, 255, 255, 0.08)',
                padding: '24px 20px',
                display: 'flex',
                flexDirection: 'column',
                zIndex: 1001,
                transform: isMobileMenuOpen ? 'translateX(0)' : 'translateX(-100%)',
                transition: 'transform 0.3s ease',
              }}
              className="mobile-sidebar"
            >
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                style={{
                  position: 'absolute',
                  top: '16px',
                  right: '16px',
                  backgroundColor: 'transparent',
                  border: 'none',
                  color: '#ffffff',
                  cursor: 'pointer',
                  padding: '8px',
                }}
              >
                <X size={24} />
              </button>
              <div style={{ fontSize: '12px', fontWeight: '600', color: '#6b7280', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.05em', fontFamily: 'Inter, sans-serif' }}>
                Admin Panel
              </div>
              <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    style={{
                      padding: '10px 14px',
                      borderRadius: '6px',
                      color: pathname === item.href ? '#fafafa' : '#a3a3a3',
                      textDecoration: 'none',
                      transition: 'all 0.2s',
                      fontSize: '13px',
                      fontWeight: '500',
                      fontFamily: 'Inter, sans-serif',
                      backgroundColor: pathname === item.href ? 'rgba(229, 9, 20, 0.15)' : 'transparent',
                      border: pathname === item.href ? '1px solid rgba(229, 9, 20, 0.25)' : '1px solid transparent',
                    }}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>

            {/* Desktop Sidebar */}
            <aside
              style={{
                width: '260px',
                backgroundColor: 'rgba(10, 10, 10, 0.98)',
                borderRight: '1px solid rgba(255, 255, 255, 0.08)',
                padding: '24px 20px',
                display: 'flex',
                flexDirection: 'column',
              }}
              className="desktop-sidebar"
            >
              <div style={{ fontSize: '12px', fontWeight: '600', color: '#6b7280', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.05em', fontFamily: 'Inter, sans-serif' }}>
                Admin Panel
              </div>
              <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    style={{
                      padding: '10px 14px',
                      borderRadius: '6px',
                      color: pathname === item.href ? '#fafafa' : '#a3a3a3',
                      textDecoration: 'none',
                      transition: 'all 0.2s',
                      fontSize: '13px',
                      fontWeight: '500',
                      fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
                      backgroundColor: pathname === item.href ? 'rgba(229, 9, 20, 0.15)' : 'transparent',
                      border: pathname === item.href ? '1px solid rgba(229, 9, 20, 0.25)' : '1px solid transparent',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = '#fafafa';
                      if (pathname !== item.href) {
                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = pathname === item.href ? '#fafafa' : '#a3a3a3';
                      if (pathname !== item.href) {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }
                    }}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </aside>

            {/* Main Content */}
            <main style={{ flex: 1, padding: '24px', overflowY: 'auto' as any }}>
              {children}
            </main>
          </div>
        </AdminProtection>
      </AuthProvider>
    </>
  );
}
