export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'danger'
  | 'ctf-primary'
  | 'ctf-ghost';

export type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-primary text-background hover:bg-primary-hover shadow-[0_0_12px_rgba(211,47,47,0.35)]',
  secondary:
    'bg-surface text-heading border border-border hover:border-primary/60',
  ghost:
    'bg-transparent text-text border border-border hover:border-primary hover:text-primary',
  danger:
    'bg-red-950/30 text-red-400 border border-red-500/40 hover:bg-red-900/40',
  'ctf-primary':
    'bg-[var(--ctf-accent)] text-[var(--ctf-bg-dominant)] hover:bg-[var(--ctf-accent-hover)] font-black shadow-[0_0_16px_rgba(0,255,65,0.25)]',
  'ctf-ghost':
    'bg-[var(--ctf-accent-surface)] text-[var(--ctf-accent)] border border-[var(--ctf-accent-border)] hover:bg-[var(--ctf-accent)]/20',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs rounded-lg',
  md: 'px-4 py-2 text-xs rounded-xl',
  lg: 'px-6 py-3 text-sm rounded-xl',
};

export function buttonClasses(
  variant: ButtonVariant = 'ctf-primary',
  size: ButtonSize = 'md',
  extraClass = ''
): string {
  return [
    'inline-flex items-center justify-center gap-2 font-bold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    extraClass,
  ]
    .filter(Boolean)
    .join(' ');
}
