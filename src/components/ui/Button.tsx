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
    'bg-[#F58220] text-white hover:bg-[#E66E0B] active:bg-[#E66E0B] shadow-sm focus-visible:ring-[#F58220]',
  secondary:
    'bg-[#F3F4F6] text-[#202124] hover:bg-[#E5E7EB] focus-visible:ring-[#F58220]',
  outline:
    'border border-[#E5E7EB] bg-white text-[#202124] hover:bg-[#F3F4F6] focus-visible:ring-[#F58220]',
  ghost:
    'bg-transparent text-[#F58220] hover:bg-[#F58220]/10 focus-visible:ring-[#F58220]',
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
