import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

type PillProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  active?: boolean;
  children: ReactNode;
};

export function Pill({ active, children, className, ...props }: PillProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center rounded-full border px-4 py-2 text-sm font-semibold transition',
        active
          ? 'border-transparent bg-slate-950 text-white shadow-lg shadow-slate-900/15'
          : 'border-slate-200/80 bg-white/80 text-slate-500 hover:border-blue-200 hover:text-slate-900',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
