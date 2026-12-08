import React from 'react';

interface PixelCardProps {
  children: React.ReactNode;
  className?: string;
  elevated?: boolean;
}

export function PixelCard({ children, className = '', elevated = false }: PixelCardProps) {
  return (
    <div className={`${elevated ? 'pixel-panel-elevated' : 'pixel-panel'} ${className}`}>
      {children}
    </div>
  );
}
