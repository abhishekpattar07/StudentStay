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
    'bg-[#C65D24] text-white hover:bg-[#AE4F1B] active:bg-[#964215] focus-visible:ring-[#C65D24]',
  secondary:
    'bg-[#174B3B] text-white hover:bg-[#10372C] active:bg-[#0B261E] focus-visible:ring-[#174B3B]',
  outline:
    'border border-[#E9EAE6] bg-white text-[#242824] hover:border-[#174B3B]/45 hover:bg-[#FAF7F0] focus-visible:ring-[#174B3B]',
  ghost:
    'bg-transparent text-[#174B3B] hover:bg-[#174B3B]/8 focus-visible:ring-[#174B3B]',
  danger:
    'bg-rose-700 text-white hover:bg-rose-800 focus-visible:ring-rose-700',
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
      className={`inline-flex items-center justify-center gap-2 font-semibold transition duration-150 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
