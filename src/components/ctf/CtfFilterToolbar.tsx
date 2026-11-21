import { FilterX, Search } from 'lucide-react';
import { Button, Card, Input, Select } from '../ui';

export type StatusFilter = 'ALL' | 'PENDING' | 'SOLVED';
export type SortKey = 'RECOMMENDED' | 'POINTS_ASC' | 'POINTS_DESC' | 'SOLVES_DESC' | 'DIFFICULTY';

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'RECOMMENDED', label: 'Recomendado (pendientes primero)' },
  { value: 'POINTS_ASC', label: 'Puntos: menor a mayor' },
  { value: 'POINTS_DESC', label: 'Puntos: mayor a menor' },
  { value: 'DIFFICULTY', label: 'Dificultad' },
  { value: 'SOLVES_DESC', label: 'Más resueltos' },
];

const STATUS_OPTIONS: { key: StatusFilter; label: string }[] = [
  { key: 'ALL', label: 'Todos' },
  { key: 'PENDING', label: 'Pendientes' },
  { key: 'SOLVED', label: 'Resueltos' },
];

export interface CtfFilterToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  sort: SortKey;
  onSortChange: (value: SortKey) => void;
  status: StatusFilter;
  onStatusChange: (value: StatusFilter) => void;
  visibleCount: number;
  totalCount: number;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

export function CtfFilterToolbar({
  searchQuery,
  onSearchChange,
  sort,
  onSortChange,
  status,
  onStatusChange,
  visibleCount,
  totalCount,
  hasActiveFilters,
  onClearFilters,
}: CtfFilterToolbarProps) {
  return (
    <Card padding="sm" className="mb-6 space-y-4">
      <div className="flex flex-col md:flex-row gap-4 justify-between md:items-center">
        <div className="w-full md:w-80">
          <Input
            type="text"
            aria-label="Buscar retos"
            placeholder="Buscar por título, descripción o categoría..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>

        <Select
          label="Orden"
          value={sort}
          onChange={(e) => onSortChange(e.target.value as SortKey)}
          options={SORT_OPTIONS}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--ctf-border-support)]">
        <div role="group" aria-label="Estado" className="flex flex-wrap items-center gap-2">
          {STATUS_OPTIONS.map((option) => {
            const active = status === option.key;
            return (
              <button
                type="button"
                key={option.key}
                onClick={() => onStatusChange(option.key)}
                aria-pressed={active}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wider transition-all ${
                  active
                    ? 'bg-[var(--ctf-accent)] text-[var(--ctf-bg-dominant)] font-bold'
                    : 'bg-[var(--ctf-bg-dominant)] border border-[var(--ctf-border-support)] text-[var(--ctf-text-support)] hover:border-[var(--ctf-accent-border)] hover:text-[var(--ctf-accent)]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 text-xs text-[var(--ctf-text-support)]">
          <span aria-live="polite">
            Mostrando <strong className="text-[var(--ctf-text-primary)]">{visibleCount}</strong> de{' '}
            {totalCount}
          </span>
          {hasActiveFilters && (
            <Button
              variant="ctf-ghost"
              size="sm"
              onClick={onClearFilters}
              leftIcon={<FilterX className="w-3.5 h-3.5" />}
            >
              Limpiar filtros
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
