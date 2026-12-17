import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#E87932] text-white hover:bg-[#C65D24] active:bg-[#C65D24] shadow-sm focus-visible:ring-[#E87932]',
  secondary:
    'bg-[#174B3B] text-white hover:bg-[#10372C] active:bg-[#10372C] shadow-sm focus-visible:ring-[#174B3B]',
  outline:
    'border border-[#E9EAE6] bg-white text-[#242824] hover:border-[#174B3B]/40 hover:bg-[#FAF7F0] focus-visible:ring-[#174B3B]',
  ghost:
    'bg-transparent text-[#174B3B] hover:bg-[#174B3B]/8 focus-visible:ring-[#174B3B]',
  danger:
    'bg-rose-600 text-white hover:bg-rose-700 focus-visible:ring-rose-600',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3.5 py-1.5 text-xs rounded-full',
  md: 'px-4 py-2.5 text-sm rounded-xl',
  lg: 'px-6 py-3 text-base rounded-full',
};

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
