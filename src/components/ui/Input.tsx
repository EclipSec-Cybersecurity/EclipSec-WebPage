import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  leftIcon?: ReactNode;
  tone?: 'corporate' | 'ctf';
}

export function Input({
  label,
  error,
  leftIcon,
  tone = 'ctf',
  id,
  className = '',
  ...rest
}: InputProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;

  const baseFieldClass =
    tone === 'ctf'
      ? 'w-full rounded-xl bg-[var(--ctf-bg-dominant)] border border-[var(--ctf-border-support)] text-sm text-[var(--ctf-text-primary)] placeholder:text-[var(--ctf-text-muted)] focus:outline-none focus:border-[var(--ctf-accent)]'
      : 'w-full rounded-lg bg-background/50 border border-border text-sm text-text placeholder:text-text-muted/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent';

  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={fieldId}
          className={
            tone === 'ctf'
              ? 'block text-xs font-bold uppercase tracking-wider text-[var(--ctf-text-support)]'
              : 'block text-sm font-semibold text-text'
          }
        >
          {label}
        </label>
      )}
      <div className="relative">
        {leftIcon && (
          <span
            aria-hidden="true"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ctf-text-muted)] pointer-events-none"
          >
            {leftIcon}
          </span>
        )}
        <input
          id={fieldId}
          className={`${baseFieldClass} ${leftIcon ? 'pl-10 pr-4 py-2.5' : 'px-4 py-2.5'} transition-colors disabled:opacity-50 ${className}`.trim()}
          {...rest}
        />
      </div>
      {error && <p className="text-xs text-[var(--ctf-danger)]">{error}</p>}
    </div>
  );
}

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
}

export function Select({ label, options, id, className = '', ...rest }: SelectProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;

  return (
    <label htmlFor={fieldId} className="inline-flex items-center gap-2 text-xs text-[var(--ctf-text-support)]">
      {label && <span className="uppercase tracking-wider font-bold">{label}</span>}
      <select
        id={fieldId}
        className={`bg-[var(--ctf-bg-dominant)] border border-[var(--ctf-border-support)] rounded-xl px-3 py-2 text-xs text-[var(--ctf-text-primary)] focus:outline-none focus:border-[var(--ctf-accent)] ${className}`.trim()}
        {...rest}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}
