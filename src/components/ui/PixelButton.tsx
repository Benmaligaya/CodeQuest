import React from 'react';

type ButtonVariant = 'gold' | 'emerald' | 'cyan' | 'slate' | 'coral';

interface PixelButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  gold: 'bg-[#facc15] text-[#0b1020] border-[#fef08a]',
  emerald: 'bg-[#34d399] text-[#052e16] border-[#a7f3d0]',
  cyan: 'bg-[#38bdf8] text-[#082f49] border-[#bae6fd]',
  slate: 'bg-[#1b2644] text-[#eef2ff] border-[#4962a6]',
  coral: 'bg-[#fb7185] text-[#4c0519] border-[#fecdd3]',
};

const SIZE_CLASSES = {
  sm: 'px-2.5 py-1.5 text-[10px]',
  md: 'px-4 py-2 text-[11px]',
  lg: 'px-5 py-3 text-xs',
};

export function PixelButton({
  variant = 'slate',
  size = 'md',
  className = '',
  children,
  ...props
}: PixelButtonProps) {
  return (
    <button
      {...props}
      className={`pixel-btn pixel-font inline-flex items-center justify-center gap-2 uppercase tracking-wide cursor-pointer ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
    >
      {children}
    </button>
  );
}
