'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface SegmentedControlProps {
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export default function SegmentedControl({ options, value, onChange, className }: SegmentedControlProps) {
  return (
    <div className={cn('inline-flex bg-white/5 rounded-2xl p-1 border border-white/10', className)}>
      {options.map((option) => {
        const isActive = value === option.value;
        
        return (
          <button
            key={option.value}
            onClick={() => onChange(option.value)}
            className="relative px-6 py-2 rounded-xl text-sm font-medium transition-colors"
          >
            {isActive && (
              <motion.div
                layoutId="segment"
                className="absolute inset-0 bg-white/10 rounded-xl"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
            <span className={cn('relative z-10', isActive ? 'text-white' : 'text-gray-400')}>
              {option.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
