'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AdminProtection from '@/components/admin/AdminProtection';

function AdminPageContent() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to overview page to avoid confusion
    router.replace('/admin/overview');
  }, [router]);

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', backgroundColor: '#0a0a0a' }}>
      <div style={{ color: '#9ca3af', fontSize: '18px' }}>Redirecting to Overview...</div>
    </div>
  );
}

export default function AdminPage() {
  return (
    <AdminProtection>
      <AdminPageContent />
    </AdminProtection>
  );
}
