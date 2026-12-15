import React from 'react';

type BadgeVariant =
  | 'orange'
  | 'subtle'
  | 'neutral'
  | 'danger'
  | 'peach'
  | 'sage'
  | 'forest'
  | 'amber';

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  orange: 'bg-[#F58220] text-white',
  subtle: 'bg-[#F58220]/10 text-[#E66E0B]',
  neutral: 'bg-[#F3F4F6] text-[#202124]',
  danger: 'bg-rose-50 text-rose-700 border border-rose-200',
  peach: 'bg-[#F58220]/10 text-[#E66E0B]',
  sage: 'bg-[#F3F4F6] text-[#202124]',
  forest: 'bg-[#F58220] text-white',
  amber: 'bg-[#F58220]/10 text-[#E66E0B]',
};

export function Badge({
  variant = 'neutral',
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
