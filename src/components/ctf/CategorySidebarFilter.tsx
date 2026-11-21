import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getChallengeCategories, type ChallengeCategoryCount } from '../../services/challenges';
import { Card, Skeleton } from '../ui';
import { DIFFICULTY_ORDER } from './challengeMeta';

export interface CategorySidebarFilterProps {
  onFilterChange: (filters: { category: string; difficulty: string }) => void;
  category?: string;
  difficulty?: string;
}

export function CategorySidebarFilter({
  onFilterChange,
  category,
  difficulty,
}: CategorySidebarFilterProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [categories, setCategories] = useState<ChallengeCategoryCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [localCategory, setSelectedCategory] = useState('');
  const [localDifficulty, setSelectedDifficulty] = useState('');
  const selectedCategory = category ?? localCategory;
  const selectedDifficulty = difficulty ?? localDifficulty;

  useEffect(() => {
    let mounted = true;
    getChallengeCategories()
      .then((data) => {
        if (mounted) setCategories(data);
      })
      .catch(() => {
        if (mounted) setCategories([]);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleSelectCategory = (cat: string) => {
    const nextCat = selectedCategory.toLowerCase() === cat.toLowerCase() ? '' : cat;
    setSelectedCategory(nextCat);
    onFilterChange({ category: nextCat, difficulty: selectedDifficulty });
  };

  const handleSelectDifficulty = (diff: string) => {
    const nextDiff = selectedDifficulty === diff ? '' : diff;
    setSelectedDifficulty(nextDiff);
    onFilterChange({ category: selectedCategory, difficulty: nextDiff });
  };

  return (
    <Card
      as="aside"
      aria-label="Filtros laterales"
      padding="sm"
      className={`transition-all duration-200 flex flex-col ${isOpen ? 'w-full xl:w-64' : 'w-full xl:w-16'}`}
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="inline-flex items-center gap-1.5 text-xs text-[var(--ctf-text-support)] hover:text-[var(--ctf-accent)] mb-4 text-left font-bold transition-colors"
      >
        {isOpen ? (
          <>
            <ChevronLeft className="w-4 h-4" aria-hidden="true" /> Contraer filtros
          </>
        ) : (
          <>
            <ChevronRight className="w-4 h-4" aria-hidden="true" /> Filtros
          </>
        )}
      </button>

      {isOpen && (
        <div className="flex flex-col space-y-6">
          <div>
            <h3 className="text-xs font-bold uppercase text-[var(--ctf-text-support)] mb-2 tracking-wider">
              Categorías
            </h3>
            {loading ? (
              <div className="space-y-2">
                <Skeleton variant="row" className="h-9" />
                <Skeleton variant="row" className="h-9" />
                <Skeleton variant="row" className="h-9" />
              </div>
            ) : (
              <div className="flex flex-col space-y-1.5">
                {categories.map((c) => {
                  const isActive = selectedCategory.toLowerCase() === c.category.toLowerCase();
                  return (
                    <button
                      type="button"
                      key={c.category}
                      onClick={() => handleSelectCategory(c.category)}
                      className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                        isActive
                          ? 'bg-[var(--ctf-accent-surface)] text-[var(--ctf-accent)] border border-[var(--ctf-accent-border)]'
                          : 'bg-[var(--ctf-bg-dominant)] text-[var(--ctf-text-support)] hover:text-[var(--ctf-text-primary)] border border-transparent'
                      }`}
                    >
                      <span className="uppercase">{c.category}</span>
                      <span className="text-xs px-2 py-0.5 rounded-md bg-[var(--ctf-bg-support)] text-[var(--ctf-text-support)] font-mono border border-[var(--ctf-border-support)]">
                        {c.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase text-[var(--ctf-text-support)] mb-2 tracking-wider">
              Dificultad
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {DIFFICULTY_ORDER.map((d) => {
                const isActive = selectedDifficulty === d;
                return (
                  <button
                    type="button"
                    key={d}
                    onClick={() => handleSelectDifficulty(d)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-all ${
                      isActive
                        ? 'bg-[var(--ctf-accent)] text-[var(--ctf-bg-dominant)] font-bold'
                        : 'bg-[var(--ctf-bg-dominant)] text-[var(--ctf-text-support)] hover:text-[var(--ctf-text-primary)] border border-[var(--ctf-border-support)]'
                    }`}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
