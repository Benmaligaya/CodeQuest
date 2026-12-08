import React from 'react';

interface IconProps {
  className?: string;
}

export function SwordIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} shapeRendering="crispEdges">
      <rect x="11" y="1" width="4" height="2" fill="#38bdf8" />
      <rect x="10" y="2" width="3" height="2" fill="#bae6fd" />
      <rect x="9" y="3" width="3" height="2" fill="#38bdf8" />
      <rect x="8" y="4" width="3" height="2" fill="#bae6fd" />
      <rect x="7" y="5" width="3" height="2" fill="#38bdf8" />
      <rect x="6" y="6" width="3" height="2" fill="#bae6fd" />
      <rect x="5" y="7" width="3" height="2" fill="#38bdf8" />
      <rect x="4" y="8" width="3" height="2" fill="#bae6fd" />
      <rect x="2" y="7" width="2" height="2" fill="#facc15" />
      <rect x="7" y="12" width="2" height="2" fill="#facc15" />
      <rect x="3" y="9" width="4" height="4" fill="#eab308" />
      <rect x="1" y="13" width="2" height="2" fill="#92400e" />
      <rect x="2" y="12" width="2" height="2" fill="#b45309" />
    </svg>
  );
}

export function FlameIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} shapeRendering="crispEdges">
      <rect x="7" y="1" width="2" height="2" fill="#f97316" />
      <rect x="6" y="3" width="4" height="2" fill="#fb923c" />
      <rect x="4" y="5" width="8" height="3" fill="#f97316" />
      <rect x="3" y="8" width="10" height="4" fill="#ea580c" />
      <rect x="5" y="7" width="6" height="5" fill="#facc15" />
      <rect x="6" y="9" width="4" height="4" fill="#fef08a" />
      <rect x="4" y="12" width="8" height="2" fill="#c2410c" />
      <rect x="5" y="14" width="6" height="1" fill="#9a3412" />
    </svg>
  );
}

export function CoinStarIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} shapeRendering="crispEdges">
      <rect x="5" y="1" width="6" height="2" fill="#fde047" />
      <rect x="3" y="3" width="10" height="2" fill="#facc15" />
      <rect x="2" y="5" width="12" height="6" fill="#eab308" />
      <rect x="5" y="4" width="6" height="8" fill="#fef08a" />
      <rect x="7" y="5" width="2" height="6" fill="#ca8a04" />
      <rect x="3" y="11" width="10" height="2" fill="#ca8a04" />
      <rect x="5" y="13" width="6" height="2" fill="#a16207" />
    </svg>
  );
}

export function LockIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} shapeRendering="crispEdges">
      <rect x="5" y="2" width="6" height="2" fill="#94a3b8" />
      <rect x="4" y="4" width="2" height="3" fill="#94a3b8" />
      <rect x="10" y="4" width="2" height="3" fill="#94a3b8" />
      <rect x="3" y="7" width="10" height="7" fill="#64748b" />
      <rect x="4" y="8" width="8" height="5" fill="#475569" />
      <rect x="7" y="9" width="2" height="3" fill="#0f172a" />
    </svg>
  );
}

export function CheckPixelIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} shapeRendering="crispEdges">
      <rect x="12" y="3" width="2" height="2" fill="#34d399" />
      <rect x="10" y="5" width="2" height="2" fill="#34d399" />
      <rect x="8" y="7" width="2" height="2" fill="#34d399" />
      <rect x="6" y="9" width="2" height="2" fill="#34d399" />
      <rect x="4" y="7" width="2" height="2" fill="#34d399" />
      <rect x="2" y="5" width="2" height="2" fill="#34d399" />
    </svg>
  );
}

export function TrophyIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} shapeRendering="crispEdges">
      <rect x="4" y="2" width="8" height="6" fill="#facc15" />
      <rect x="2" y="3" width="2" height="3" fill="#eab308" />
      <rect x="12" y="3" width="2" height="3" fill="#eab308" />
      <rect x="5" y="8" width="6" height="2" fill="#eab308" />
      <rect x="7" y="10" width="2" height="2" fill="#ca8a04" />
      <rect x="4" y="12" width="8" height="2" fill="#a16207" />
      <rect x="6" y="3" width="2" height="3" fill="#fef08a" />
    </svg>
  );
}

export function VolumeOnIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} shapeRendering="crispEdges">
      <rect x="2" y="6" width="3" height="4" fill="currentColor" />
      <rect x="5" y="4" width="2" height="8" fill="currentColor" />
      <rect x="7" y="2" width="2" height="12" fill="currentColor" />
      <rect x="11" y="5" width="1" height="6" fill="#38bdf8" />
      <rect x="13" y="3" width="1" height="10" fill="#38bdf8" />
    </svg>
  );
}

export function VolumeOffIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} shapeRendering="crispEdges">
      <rect x="2" y="6" width="3" height="4" fill="currentColor" />
      <rect x="5" y="4" width="2" height="8" fill="currentColor" />
      <rect x="7" y="2" width="2" height="12" fill="currentColor" />
      <rect x="11" y="5" width="1" height="2" fill="#fb7185" />
      <rect x="13" y="5" width="1" height="2" fill="#fb7185" />
      <rect x="12" y="7" width="1" height="2" fill="#fb7185" />
      <rect x="11" y="9" width="1" height="2" fill="#fb7185" />
      <rect x="13" y="9" width="1" height="2" fill="#fb7185" />
    </svg>
  );
}

export function FloppyIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} shapeRendering="crispEdges">
      <rect x="2" y="2" width="11" height="12" fill="#38bdf8" />
      <rect x="13" y="3" width="1" height="11" fill="#0284c7" />
      <rect x="4" y="2" width="6" height="4" fill="#e2e8f0" />
      <rect x="7" y="3" width="2" height="2" fill="#1e293b" />
      <rect x="4" y="8" width="8" height="5" fill="#f8fafc" />
      <rect x="5" y="10" width="6" height="1" fill="#94a3b8" />
    </svg>
  );
}

export function PlayPixelIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} shapeRendering="crispEdges">
      <rect x="4" y="2" width="2" height="12" fill="currentColor" />
      <rect x="6" y="3" width="2" height="10" fill="currentColor" />
      <rect x="8" y="4" width="2" height="8" fill="currentColor" />
      <rect x="10" y="6" width="2" height="4" fill="currentColor" />
      <rect x="12" y="7" width="1" height="2" fill="currentColor" />
    </svg>
  );
}

export function TerminalPixelIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} shapeRendering="crispEdges">
      <rect x="1" y="2" width="14" height="12" fill="#0f172a" stroke="#38bdf8" strokeWidth="1" />
      <rect x="3" y="5" width="2" height="2" fill="#34d399" />
      <rect x="5" y="7" width="2" height="2" fill="#34d399" />
      <rect x="3" y="9" width="2" height="2" fill="#34d399" />
      <rect x="8" y="9" width="4" height="2" fill="#facc15" />
    </svg>
  );
}

export function SparklesPixelIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} shapeRendering="crispEdges">
      <rect x="7" y="1" width="2" height="4" fill="#facc15" />
      <rect x="7" y="11" width="2" height="4" fill="#facc15" />
      <rect x="1" y="7" width="4" height="2" fill="#facc15" />
      <rect x="11" y="7" width="4" height="2" fill="#facc15" />
      <rect x="5" y="5" width="6" height="6" fill="#fef08a" />
      <rect x="2" y="2" width="2" height="2" fill="#38bdf8" />
      <rect x="12" y="12" width="2" height="2" fill="#38bdf8" />
    </svg>
  );
}
