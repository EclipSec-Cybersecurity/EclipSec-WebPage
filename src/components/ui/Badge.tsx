import type { HTMLAttributes, ReactNode } from 'react';

export type BadgeVariant = 'default' | 'accent' | 'success' | 'warning' | 'danger' | 'outline';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default:
    'bg-[var(--ctf-bg-support)] text-[var(--ctf-text-support)] border border-[var(--ctf-border-support)]',
  accent:
    'bg-[var(--ctf-accent-surface)] text-[var(--ctf-accent)] border border-[var(--ctf-accent-border)]',
  success:
    'bg-emerald-500/10 text-emerald-400 border border-emerald-500/40',
  warning:
    'bg-yellow-500/10 text-yellow-400 border border-yellow-500/40',
  danger:
    'bg-red-500/10 text-red-400 border border-red-500/40',
  outline:
    'bg-transparent text-[var(--ctf-text-primary)] border border-[var(--ctf-border-support)]',
};

export function Badge({
  variant = 'default',
  className = '',
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider ${VARIANT_CLASSES[variant]} ${className}`.trim()}
      {...rest}
    >
      {children}
    </span>
  );
}
