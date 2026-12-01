import { useEffect, useId, useRef, useState } from 'react';
import { Info, X } from 'lucide-react';

interface InfoPopoverProps {
    label: string;
    title: string;
    description: string;
    align?: 'left' | 'right';
}

const InfoPopover = ({
    label,
    title,
    description,
    align = 'right',
}: InfoPopoverProps) => {
    const [open, setOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const panelId = useId();

    useEffect(() => {
        if (!open) return;

        const handleOutside = (event: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setOpen(false);
            }
        };

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setOpen(false);
            }
        };

        document.addEventListener('mousedown', handleOutside);
        document.addEventListener('keydown', handleEscape);
        return () => {
            document.removeEventListener('mousedown', handleOutside);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [open]);

    return (
        <div ref={containerRef} className="relative inline-flex items-center shrink-0">
            <button
                type="button"
                aria-label={label}
                aria-expanded={open}
                aria-controls={panelId}
                onClick={(e) => {
                    e.stopPropagation();
                    setOpen((prev) => !prev);
                }}
                className={`w-6 h-6 rounded-full border inline-flex items-center justify-center transition-colors ${
                    open
                        ? 'bg-primary text-background border-primary'
                        : 'bg-background/90 border-border text-text-muted hover:border-primary/60 hover:text-primary'
                }`}
            >
                <Info className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            {open && (
                <div
                    id={panelId}
                    role="tooltip"
                    onClick={(e) => e.stopPropagation()}
                    className={`absolute top-full mt-2 z-30 w-64 sm:w-72 p-3.5 rounded-xl bg-surface border border-primary/40 shadow-xl text-left ${
                        align === 'left' ? 'left-0' : 'right-0'
                    }`}
                >
                    <div className="flex items-start justify-between gap-2 mb-1">
                        <p className="text-xs font-bold text-heading leading-snug">{title}</p>
                        <button
                            type="button"
                            aria-label="Cerrar información"
                            onClick={() => setOpen(false)}
                            className="text-text-muted hover:text-heading p-0.5 rounded transition-colors shrink-0"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                    </div>
                    <p className="text-xs text-text-muted leading-relaxed">{description}</p>
                </div>
            )}
        </div>
    );
};

export default InfoPopover;
