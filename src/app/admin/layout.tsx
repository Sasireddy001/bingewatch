'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AuthProvider } from '@/contexts/AuthContext';
import AdminProtection from '@/components/admin/AdminProtection';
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
    <AuthProvider>
      <AdminProtection>
        <div className="admin-layout">
      {/* Mobile Header */}
      <header className="admin-mobile-header">
        <div className="admin-mobile-logo">
          <Database style={{ width: '24px', height: '24px', color: '#10b981' }} />
          <span className="admin-mobile-title">SasiHub Admin</span>
        </div>

        <button
          onClick={() => setIsMobileMenuOpen(true)}
          className="admin-menu-button"
        >
          <Menu style={{ width: '24px', height: '24px' }} />
        </button>
      </header>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div
          onClick={() => setIsMobileMenuOpen(false)}
          className="admin-menu-overlay"
        />
      )}

      {/* Mobile Menu */}
      <div className={`admin-mobile-menu ${isMobileMenuOpen ? 'open' : ''}`}>
        <div className="admin-mobile-menu-header">
          <h1 className="admin-mobile-menu-title">
            <Database style={{ width: '24px', height: '24px' }} />
            Admin
          </h1>
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="admin-close-button"
          >
            <X style={{ width: '24px', height: '24px' }} />
          </button>
        </div>

        <nav className="admin-mobile-nav">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`admin-nav-link ${isActive ? 'active' : ''}`}
              >
                <item.icon style={{ width: '20px', height: '20px' }} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Desktop Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <h1>
            <Database style={{ width: '24px', height: '24px', color: '#10b981' }} />
            SasiHub Admin
          </h1>
        </div>

        <nav className="admin-sidebar-nav">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`admin-nav-link ${isActive ? 'active' : ''}`}
              >
                <item.icon style={{ width: '20px', height: '20px' }} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        {children}
      </main>

      <style jsx>{`
        .admin-layout {
          display: flex;
          min-height: 100vh;
          background-color: #0a0a0a;
        }

        .admin-mobile-header {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          height: 64px;
          background-color: #0f172a;
          border-bottom: 1px solid #1e293b;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 16px;
          z-index: 50;
        }

        @media (min-width: 1024px) {
          .admin-mobile-header {
            display: none;
          }
        }

        .admin-mobile-logo {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .admin-mobile-title {
          font-size: 18px;
          font-weight: 700;
          color: #10b981;
          letter-spacing: -0.5px;
        }

        .admin-menu-button {
          background-color: transparent;
          border: none;
          color: #ffffff;
          cursor: pointer;
          padding: 10px;
          border-radius: 8px;
          transition: background-color 0.2s;
        }

        .admin-menu-button:hover {
          background-color: rgba(255, 255, 255, 0.1);
        }

        .admin-menu-overlay {
          position: fixed;
          inset: 0;
          background-color: rgba(0, 0, 0, 0.8);
          z-index: 60;
        }

        .admin-mobile-menu {
          position: fixed;
          top: 0;
          left: 0;
          bottom: 0;
          width: 280px;
          background-color: #0f172a;
          border-right: 1px solid #1e293b;
          z-index: 70;
          transform: translateX(-100%);
          transition: transform 0.3s ease;
          display: flex;
          flex-direction: column;
        }

        @media (min-width: 1024px) {
          .admin-mobile-menu {
            display: none;
          }
        }

        .admin-mobile-menu.open {
          transform: translateX(0);
        }

        .admin-mobile-menu-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 24px 20px;
          border-bottom: 1px solid #1e293b;
        }

        .admin-mobile-menu-title {
          font-size: 20px;
          font-weight: 700;
          color: #10b981;
          margin: 0;
          display: flex;
          align-items: center;
          gap: 10px;
          letter-spacing: -0.5px;
        }

        .admin-close-button {
          background-color: transparent;
          border: none;
          color: #ffffff;
          cursor: pointer;
          padding: 10px;
          border-radius: 8px;
          transition: background-color 0.2s;
        }

        .admin-close-button:hover {
          background-color: rgba(255, 255, 255, 0.1);
        }

        .admin-mobile-nav {
          flex: 1;
          padding: 20px 16px;
          overflow-y: auto;
        }

        .admin-sidebar {
          width: 260px;
          background-color: #0f172a;
          border-right: 1px solid #1e293b;
          display: none;
          flex-direction: column;
          position: fixed;
          left: 0;
          top: 0;
          bottom: 0;
          z-index: 40;
        }

        @media (min-width: 1024px) {
          .admin-sidebar {
            display: flex;
          }
        }

        .admin-sidebar-header {
          padding: 24px 20px;
          border-bottom: 1px solid #1e293b;
        }

        .admin-sidebar-header h1 {
          font-size: 20px;
          font-weight: 700;
          color: #10b981;
          margin: 0;
          display: flex;
          align-items: center;
          gap: 10px;
          letter-spacing: -0.5px;
        }

        .admin-sidebar-nav {
          flex: 1;
          padding: 20px 16px;
          overflow-y: auto;
        }

        .admin-nav-link {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 14px 16px;
          border-radius: 10px;
          color: #94a3b8;
          text-decoration: none;
          margin-bottom: 8px;
          background-color: transparent;
          transition: all 0.2s ease;
          font-size: 15px;
          font-weight: 500;
          border: 1px solid transparent;
        }

        .admin-nav-link:hover {
          background-color: #1e293b;
          color: #ffffff;
          border-color: #334155;
        }

        .admin-nav-link.active {
          color: #10b981;
          background-color: rgba(16, 185, 129, 0.15);
          border-color: rgba(16, 185, 129, 0.3);
          font-weight: 600;
        }

        .admin-main {
          flex: 1;
          margin-left: 0;
          padding-top: 64px;
        }

        @media (min-width: 1024px) {
          .admin-main {
            margin-left: 260px;
            padding-top: 0;
          }
        }
      `}</style>
      </div>
      </AdminProtection>
    </AuthProvider>
  );
}
