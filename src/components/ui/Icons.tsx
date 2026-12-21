import {
  Braces,
  Binary,
  Type,
  Terminal,
  Globe,
  ArrowLeftRight,
  ShieldCheck,
  type LucideProps,
} from 'lucide-react';
import type { ToolCategory } from '../../types';

export function CategoryIcon({
  category,
  className = 'w-4 h-4',
  ...props
}: { category: ToolCategory } & LucideProps) {
  switch (category) {
    case 'json':
      return <Braces className={className} {...props} />;
    case 'encoder':
      return <Binary className={className} {...props} />;
    case 'text':
      return <Type className={className} {...props} />;
    case 'developer':
      return <Terminal className={className} {...props} />;
    case 'web':
      return <Globe className={className} {...props} />;
    case 'converter':
      return <ArrowLeftRight className={className} {...props} />;
    case 'security':
      return <ShieldCheck className={className} {...props} />;
    default:
      return <Terminal className={className} {...props} />;
  }
}

export function DevVaultLogo({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="10" fill="#191B17" stroke="#41463A" strokeWidth="2.5" />
      <path
        d="M19 20L31 32L19 44"
        fill="none"
        stroke="var(--dv-accent)"
        strokeWidth="5.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <line
        x1="34"
        y1="44"
        x2="47"
        y2="44"
        stroke="#F4F5EF"
        strokeWidth="5.5"
        strokeLinecap="square"
      />
    </svg>
  );
}
