'use client';

import { motion } from 'framer-motion';

interface SegmentedControlProps {
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export default function SegmentedControl({ options, value, onChange, className }: SegmentedControlProps) {
  return (
    <div style={{ display: 'inline-flex', backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: '16px', padding: '4px', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
      {options.map((option) => {
        const isActive = value === option.value;
        
        return (
          <button
            key={option.value}
            onClick={() => onChange(option.value)}
            style={{ 
              position: 'relative',
              padding: '8px 24px',
              borderRadius: '12px',
              fontSize: '14px',
              fontWeight: '500',
              fontFamily: 'Inter, sans-serif',
              color: isActive ? '#fafafa' : '#9ca3af',
              backgroundColor: 'transparent',
              border: 'none',
              cursor: 'pointer',
              transition: 'color 0.2s'
            }}
            onMouseEnter={(e) => {
              if (!isActive) e.currentTarget.style.color = '#fafafa';
            }}
            onMouseLeave={(e) => {
              if (!isActive) e.currentTarget.style.color = '#9ca3af';
            }}
          >
            {isActive && (
              <motion.div
                layoutId="segment"
                style={{ 
                  position: 'absolute', 
                  inset: 0, 
                  backgroundColor: 'rgba(229, 9, 20, 0.2)', 
                  borderRadius: '12px',
                  border: '1px solid rgba(229, 9, 20, 0.3)'
                }}
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
            <span style={{ position: 'relative', zIndex: 10 }}>
              {option.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
