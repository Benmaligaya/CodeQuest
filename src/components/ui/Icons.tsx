import React from 'react';
import {
  Award,
  CheckCircle2,
  Code2,
  Compass,
  Flame,
  HardDriveDownload,
  HelpCircle,
  Layers,
  Lock,
  Play,
  Smartphone,
  Sparkles,
  Terminal,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';

interface IconProps {
  className?: string;
}

export function BrandIcon({ className = 'w-5 h-5 text-emerald-400' }: IconProps) {
  return <Code2 className={className} strokeWidth={2.2} />;
}

export function FlameIcon({ className = 'w-4 h-4 text-amber-400' }: IconProps) {
  return <Flame className={className} strokeWidth={2.2} />;
}

export function XpZapIcon({ className = 'w-4 h-4 text-amber-400' }: IconProps) {
  return <Zap className={className} strokeWidth={2.2} />;
}

export function LockIcon({ className = 'w-4 h-4 text-slate-500' }: IconProps) {
  return <Lock className={className} strokeWidth={2.2} />;
}

export function CheckIcon({ className = 'w-4 h-4 text-emerald-400' }: IconProps) {
  return <CheckCircle2 className={className} strokeWidth={2.2} />;
}

export function AwardIcon({ className = 'w-4 h-4 text-amber-400' }: IconProps) {
  return <Award className={className} strokeWidth={2.2} />;
}

export function VolumeOnIcon({ className = 'w-4 h-4' }: IconProps) {
  return <Volume2 className={className} strokeWidth={2.1} />;
}

export function VolumeOffIcon({ className = 'w-4 h-4 text-rose-400' }: IconProps) {
  return <VolumeX className={className} strokeWidth={2.1} />;
}

export function BackupIcon({ className = 'w-4 h-4' }: IconProps) {
  return <HardDriveDownload className={className} strokeWidth={2.1} />;
}

export function PlayIcon({ className = 'w-4 h-4' }: IconProps) {
  return <Play className={className} strokeWidth={2.2} />;
}

export function TerminalIcon({ className = 'w-4 h-4 text-emerald-400' }: IconProps) {
  return <Terminal className={className} strokeWidth={2.2} />;
}

export function SparklesIcon({ className = 'w-4 h-4 text-amber-400' }: IconProps) {
  return <Sparkles className={className} strokeWidth={2.2} />;
}

export function CompassIcon({ className = 'w-4 h-4 text-emerald-400' }: IconProps) {
  return <Compass className={className} strokeWidth={2.2} />;
}

export function LayersIcon({ className = 'w-4 h-4 text-teal-400' }: IconProps) {
  return <Layers className={className} strokeWidth={2.2} />;
}

export function CloseIcon({ className = 'w-4 h-4' }: IconProps) {
  return <X className={className} strokeWidth={2.2} />;
}

export function HelpIcon({ className = 'w-4 h-4' }: IconProps) {
  return <HelpCircle className={className} strokeWidth={2.1} />;
}

export function SmartphoneIcon({ className = 'w-4 h-4' }: IconProps) {
  return <Smartphone className={className} strokeWidth={2.1} />;
}
