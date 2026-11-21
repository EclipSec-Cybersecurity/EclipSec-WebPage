import type { ReactNode } from 'react';

export type CtfShellWidth = '5xl' | '6xl' | 'wide';

export interface CtfPageShellProps {
  children: ReactNode;
  maxWidth?: CtfShellWidth;
}

const WIDTH_CLASSES: Record<CtfShellWidth, string> = {
  '5xl': 'max-w-5xl',
  '6xl': 'max-w-6xl',
  wide: 'max-w-[1600px]',
};

export function CtfPageShell({ children, maxWidth = '5xl' }: CtfPageShellProps) {
  return (
    <div data-surface="ctf" className="ctf-shell relative overflow-x-hidden">
      <div className="ctf-grid-bg" aria-hidden="true" />
      <div className="ctf-scanline-bg" aria-hidden="true" />
      <main className={`relative z-10 w-full ${WIDTH_CLASSES[maxWidth]} mx-auto px-4 py-6`}>
        {children}
      </main>
    </div>
  );
}
