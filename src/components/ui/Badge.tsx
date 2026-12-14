import React from 'react';

type BadgeVariant = 'orange' | 'peach' | 'sage' | 'neutral' | 'danger' | 'forest' | 'amber';

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  orange: 'bg-[#F58220] text-white',
  peach: 'bg-[#FCEBDD] text-[#E66E0B]',
  sage: 'bg-[#E5EFE7] text-[#205937]',
  forest: 'bg-[#E5EFE7] text-[#205937]',
  amber: 'bg-[#FCEBDD] text-[#9A4B04]',
  neutral: 'bg-white border border-[#EDE4DA] text-[#727272]',
  danger: 'bg-rose-100 text-rose-800',
};

export function Badge({
  variant = 'peach',
  children,
  className = '',
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${BADGE_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
