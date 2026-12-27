'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AuthProvider } from '@/contexts/AuthContext';
import { AnalyticsProvider } from '@/contexts/AnalyticsContext';
import AdminProtection from '@/components/admin/AdminProtection';

const navItems = [
  { label: 'Overview', href: '/admin/overview' },
  { label: 'Media Library', href: '/admin/library' },
  { label: 'Add Item', href: '/admin/add' },
  { label: 'Bulk Import', href: '/admin/bulk-import' },
  { label: 'Collections', href: '/admin/collections' },
  { label: 'Favorites', href: '/admin/favorites' },
  { label: 'Masterpieces', href: '/admin/masterpieces' },
  { label: 'Watch History', href: '/admin/history' },
  { label: 'Music', href: '/admin/music' },
  { label: 'Artwork', href: '/admin/artwork' },
  { label: 'Import/Export', href: '/admin/import-export' },
  { label: 'Activity', href: '/admin/activity' },
  { label: 'Settings', href: '/admin/settings' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <AuthProvider>
      <AnalyticsProvider>
        <AdminProtection>
          <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#0a0a0a' }}>
        {/* Sidebar */}
        <aside style={{
          width: '260px',
          backgroundColor: '#0f172a',
          borderRight: '1px solid #1e293b',
          padding: '24px 20px',
          display: 'flex',
          flexDirection: 'column',
        }}>
          <h1 style={{ fontSize: '20px', fontWeight: 'bold', color: '#10b981', marginBottom: '24px' }}>
            SasiHub Admin
          </h1>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  padding: '14px 16px',
                  borderRadius: '10px',
                  color: pathname === item.href ? '#10b981' : '#94a3b8',
                  textDecoration: 'none',
                  backgroundColor: pathname === item.href ? 'rgba(16, 185, 129, 0.15)' : 'transparent',
                  border: pathname === item.href ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid transparent',
                  transition: 'all 0.2s',
                  fontSize: '15px',
                  fontWeight: pathname === item.href ? '600' : '500',
                }}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main style={{ flex: 1, padding: '24px' }}>
          {children}
        </main>
      </div>
        </AdminProtection>
      </AnalyticsProvider>
    </AuthProvider>
  );
}
