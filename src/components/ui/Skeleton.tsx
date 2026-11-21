export type SkeletonVariant = 'text' | 'title' | 'card' | 'avatar' | 'badge' | 'row';
export type SkeletonTone = 'ctf' | 'corporate';

export interface SkeletonProps {
  variant?: SkeletonVariant;
  tone?: SkeletonTone;
  className?: string;
}

const VARIANT_CLASSES: Record<SkeletonVariant, string> = {
  text: 'h-4 w-full',
  title: 'h-6 w-2/3',
  card: 'h-44 w-full rounded-2xl',
  avatar: 'h-12 w-12 rounded-xl shrink-0',
  badge: 'h-6 w-20 rounded-md',
  row: 'h-12 w-full rounded-xl',
};

export function Skeleton({ variant = 'text', tone = 'ctf', className = '' }: SkeletonProps) {
  const toneClass = tone === 'corporate' ? 'ui-skeleton ui-skeleton-corporate' : 'ui-skeleton';
  return (
    <div
      aria-hidden="true"
      className={`${toneClass} ${VARIANT_CLASSES[variant]} ${className}`.trim()}
    />
  );
}

export interface SkeletonCardProps {
  count?: number;
  tone?: SkeletonTone;
}

export function SkeletonCard({ count = 4, tone = 'ctf' }: SkeletonCardProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5" aria-hidden="true">
      {Array.from({ length: count }, (_, idx) => (
        <div key={idx} className="ctf-card p-5 space-y-4 min-h-[188px]">
          <div className="flex items-center justify-between gap-3">
            <Skeleton variant="badge" tone={tone} />
            <Skeleton variant="badge" tone={tone} className="w-16" />
          </div>
          <Skeleton variant="title" tone={tone} />
          <div className="space-y-2">
            <Skeleton variant="text" tone={tone} />
            <Skeleton variant="text" tone={tone} className="w-4/5" />
          </div>
          <div className="pt-3 border-t border-[var(--ctf-border-support)] flex items-center justify-between">
            <Skeleton variant="badge" tone={tone} className="w-24" />
            <Skeleton variant="badge" tone={tone} className="w-28 h-9 rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  );
}

export interface SkeletonTableRowsProps {
  rows?: number;
  tone?: SkeletonTone;
}

export function SkeletonTableRows({ rows = 5, tone = 'ctf' }: SkeletonTableRowsProps) {
  return (
    <div className="ctf-card p-4 space-y-3" aria-hidden="true">
      {Array.from({ length: rows }, (_, idx) => (
        <Skeleton key={idx} variant="row" tone={tone} />
      ))}
    </div>
  );
}
