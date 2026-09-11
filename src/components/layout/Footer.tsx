'use client';

import Link from 'next/link';
import { Heart, Code, Globe } from 'lucide-react';
import TMDBAttribution from '@/components/ui/TMDBAttribution';

export function Footer() {
  return (
    <footer style={{ position: 'relative', padding: 'clamp(32px, 4vw, 48px) 16px', borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
      <div style={{ width: '100%', maxWidth: '1600px', margin: '0 auto' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'clamp(16px, 2vw, 24px)' }}>
          <div style={{ textAlign: 'center' }}>
            <p 
              style={{ 
                background: 'linear-gradient(135deg, #e50914 0%, #b81d24 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                fontWeight: '800',
                fontSize: 'clamp(20px, 2.5vw, 24px)',
                marginBottom: '8px',
                fontFamily: 'Inter, sans-serif',
                letterSpacing: '-0.03em'
              }}
            >
              SasiHub
            </p>
            <p style={{ color: '#6b7280', fontSize: 'clamp(12px, 1.3vw, 14px)', fontFamily: 'Inter, sans-serif' }}>Personal entertainment archive</p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(16px, 2vw, 24px)' }}>
            <a
              href="https://github.com/Sasireddy001/bingewatch"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#6b7280', transition: 'color 0.2s', textDecoration: 'none' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#ffffff';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#6b7280';
              }}
            >
              <Code style={{ width: 'clamp(18px, 2.2vw, 20px)', height: 'clamp(18px, 2.2vw, 20px)' }} />
            </a>
            <a
              href="https://bingewatch-sasihub.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#6b7280', transition: 'color 0.2s', textDecoration: 'none' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#ffffff';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#6b7280';
              }}
            >
              <Globe style={{ width: 'clamp(18px, 2.2vw, 20px)', height: 'clamp(18px, 2.2vw, 20px)' }} />
            </a>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#6b7280', fontSize: 'clamp(12px, 1.3vw, 14px)', fontFamily: 'Inter, sans-serif' }}>
              Made with <Heart style={{ width: 'clamp(14px, 1.8vw, 16px)', height: 'clamp(14px, 1.8vw, 16px)', color: '#ef4444', fill: '#ef4444' }} /> by Sasidhar
            </div>
            <TMDBAttribution />
          </div>
        </div>
      </div>
    </footer>
  );
}
