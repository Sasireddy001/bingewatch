'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AuthProvider } from '@/contexts/AuthContext';
import AdminProtection from '@/components/admin/AdminProtection';

const navItems = [
  { label: 'Overview', href: '/admin/overview' },
  { label: 'Media Library', href: '/admin/library' },
  { label: 'Add Item', href: '/admin/add' },
  { label: 'Hero Section', href: '/admin/hero' },
  { label: 'Bulk Import', href: '/admin/bulk-import' },
  { label: 'Collections', href: '/admin/collections' },
  { label: 'Favorites', href: '/admin/favorites' },
  { label: 'Masterpieces', href: '/admin/masterpieces' },
  { label: 'Watch History', href: '/admin/history' },
  { label: 'Music', href: '/admin/music' },
  { label: 'Import/Export', href: '/admin/import-export' },
  { label: 'Activity', href: '/admin/activity' },
  { label: 'Settings', href: '/admin/settings' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <AuthProvider>
      <AdminProtection>
        <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#0a0a0a' }}>
          {/* Sidebar */}
          <aside style={{
            width: '260px',
            backgroundColor: 'rgba(10, 10, 10, 0.98)',
            borderRight: '1px solid rgba(255, 255, 255, 0.08)',
            padding: '24px 20px',
            display: 'flex',
            flexDirection: 'column',
          }}>
            <div style={{ fontSize: '12px', fontWeight: '600', color: '#6b7280', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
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
          <main style={{ flex: 1, padding: '24px', overflowY: 'auto' }}>
            {children}
          </main>
        </div>
      </AdminProtection>
    </AuthProvider>
  );
}
