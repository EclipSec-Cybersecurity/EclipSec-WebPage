import type { HTMLAttributes, ReactNode } from 'react';

export type CardTone = 'corporate' | 'ctf' | 'ctf-active';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'article' | 'section' | 'aside';
  tone?: CardTone;
  padding?: CardPadding;
  children: ReactNode;
}

const TONE_CLASSES: Record<CardTone, string> = {
  corporate: 'rounded-2xl border border-border bg-surface/60 backdrop-blur-sm',
  ctf: 'ctf-card backdrop-blur-md',
  'ctf-active': 'ctf-card-active backdrop-blur-md',
};

const PADDING_CLASSES: Record<CardPadding, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
};

export function Card({
  as: Component = 'div',
  tone = 'ctf',
  padding = 'md',
  className = '',
  children,
  ...rest
}: CardProps) {
  return (
    <Component
      className={`${TONE_CLASSES[tone]} ${PADDING_CLASSES[padding]} ${className}`.trim()}
      {...rest}
    >
      {children}
    </Component>
  );
}
