'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AuthProvider } from '@/contexts/AuthContext';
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
            <div style={{ marginBottom: '24px' }}>
              <Link
                href="/"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  textDecoration: 'none',
                  gap: '8px'
                }}
              >
                <svg 
                  width="28" 
                  height="28" 
                  viewBox="0 0 28 28" 
                  fill="none" 
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#a855f7" />
                      <stop offset="100%" stopColor="#ec4899" />
                    </linearGradient>
                  </defs>
                  <path 
                    d="M7 4 L7 12 L12 12 M7 12 L7 20 M12 7 L12 15 L17 15 M12 15 L12 18" 
                    stroke="url(#logoGradient)" 
                    strokeWidth="2.2" 
                    strokeLinecap="round" 
                    strokeLinejoin="round"
                  />
                  <circle 
                    cx="14" 
                    cy="14" 
                    r="10" 
                    stroke="url(#logoGradient)" 
                    strokeWidth="1.5" 
                    opacity="0.3"
                  />
                </svg>
                <span style={{ 
                  fontSize: '20px',
                  fontWeight: '700',
                  color: '#ffffff',
                  fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
                  letterSpacing: '-0.01em',
                }}>
                  <span style={{ color: '#fafafa' }}>Sasi</span><span style={{ color: '#a855f7' }}>Hub</span>
                </span>
              </Link>
            </div>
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
