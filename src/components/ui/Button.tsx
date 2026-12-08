import React from 'react';

type ButtonVariant = 'emerald' | 'amber' | 'teal' | 'slate' | 'rose';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  emerald: 'bg-emerald-500 text-slate-950 border-emerald-400 font-semibold',
  amber: 'bg-amber-400 text-slate-950 border-amber-300 font-semibold',
  teal: 'bg-teal-400 text-slate-950 border-teal-300 font-semibold',
  slate: 'bg-[#1b202b] text-slate-100 border-[#343d50] font-medium hover:border-slate-500',
  rose: 'bg-rose-500/90 text-white border-rose-400 font-semibold',
};

const SIZE_CLASSES = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-xs',
  lg: 'px-5 py-2.5 text-sm',
};

export function Button({
  variant = 'slate',
  size = 'md',
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      className={`bw-btn inline-flex items-center justify-center gap-2 tracking-wide cursor-pointer ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
    >
      {children}
    </button>
  );
}
