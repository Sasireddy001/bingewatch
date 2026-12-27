'use client';

// import { BulkSmartImportWizard } from '@/components/admin/BulkSmartImportWizard';

export default function BulkImportPage() {
  return (
    <div style={{ padding: '24px' }}>
      <h1 style={{
        fontSize: 'clamp(24px, 4vw, 32px)',
        fontWeight: 'bold',
        color: '#ffffff',
        marginBottom: '8px',
      }}>
        Bulk Import
      </h1>
      <p style={{ color: '#9ca3af', marginBottom: '24px' }}>
        Import multiple items at once
      </p>
      
      <div style={{
        backgroundColor: '#171717',
        border: '1px solid #262626',
        borderRadius: '12px',
        padding: '24px',
        textAlign: 'center',
      }}>
        <p style={{ color: '#9ca3af', marginBottom: '16px' }}>
          Bulk import is temporarily disabled while we enhance the feature.
        </p>
        <p style={{ color: '#6b7280', fontSize: '14px' }}>
          In the meantime, you can add items individually using the <a href="/admin/add" style={{ color: '#10b981' }}>Add Item</a> page.
        </p>
      </div>
      
      {/* <BulkSmartImportWizard /> */}
    </div>
  );
}
