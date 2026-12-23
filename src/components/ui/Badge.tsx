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
  orange: 'bg-[#C65D24] text-white',
  subtle: 'bg-[#E87932]/14 text-[#964215]',
  neutral: 'bg-[#FAF7F0] text-[#242824] border border-[#E9EAE6]',
  danger: 'bg-rose-50 text-rose-800 border border-rose-200',
  peach: 'bg-[#E87932]/14 text-[#964215]',
  sage: 'bg-[#174B3B]/10 text-[#10372C]',
  forest: 'bg-[#174B3B] text-white',
  amber: 'bg-[#E87932]/14 text-[#964215]',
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
