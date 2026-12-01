import { motion, useReducedMotion } from 'framer-motion';

const HeroVisual = () => {
    const shouldReduceMotion = useReducedMotion();

    return (
        <div
            aria-hidden="true"
            className="relative w-full max-w-[440px] mx-auto aspect-square flex items-center justify-center select-none"
        >
            {/* Subtle radial backdrop */}
            <div className="absolute inset-6 rounded-full bg-[radial-gradient(circle,rgba(211,47,47,0.14)_0%,transparent_70%)] pointer-events-none" />

            {/* Architectural geometric SVG composition */}
            <svg
                viewBox="0 0 400 400"
                className="w-full h-full text-border"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                {/* Structural grid axes */}
                <line x1="200" y1="20" x2="200" y2="380" stroke="currentColor" strokeOpacity="0.35" strokeDasharray="4 6" />
                <line x1="20" y1="200" x2="380" y2="200" stroke="currentColor" strokeOpacity="0.35" strokeDasharray="4 6" />

                {/* Corner registration marks */}
                <path d="M44 72 V44 H72" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.5" />
                <path d="M328 44 H356 V72" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.5" />
                <path d="M44 328 V356 H72" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.5" />
                <path d="M328 356 H356 V328" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.5" />

                {/* Outer static ring */}
                <circle
                    cx="200"
                    cy="200"
                    r="150"
                    stroke="currentColor"
                    strokeOpacity="0.45"
                    strokeWidth="1"
                />

                {/* Rotating segmented perimeter ring */}
                <motion.g
                    style={{ transformOrigin: '200px 200px' }}
                    animate={shouldReduceMotion ? undefined : { rotate: 360 }}
                    transition={
                        shouldReduceMotion
                            ? undefined
                            : { duration: 48, repeat: Infinity, ease: 'linear' }
                    }
                >
                    <circle
                        cx="200"
                        cy="200"
                        r="128"
                        stroke="#D32F2F"
                        strokeOpacity="0.55"
                        strokeWidth="1.5"
                        strokeDasharray="42 18 10 18"
                    />
                    <circle cx="200" cy="72" r="3.5" fill="#D32F2F" />
                    <circle cx="328" cy="200" r="2.5" fill="#FF5252" />
                </motion.g>

                {/* Inner octagon frame */}
                <polygon
                    points="200,98 272,128 302,200 272,272 200,302 128,272 98,200 128,128"
                    stroke="currentColor"
                    strokeOpacity="0.6"
                    strokeWidth="1"
                />

                {/* Accent inner ring */}
                <circle
                    cx="200"
                    cy="200"
                    r="72"
                    stroke="#D32F2F"
                    strokeOpacity="0.3"
                    strokeWidth="1"
                />
            </svg>

            {/* Official EclipSec logo as secondary central emblem */}
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-24 h-24 rounded-2xl bg-surface/90 border border-border shadow-lg flex items-center justify-center p-4 backdrop-blur-sm">
                    <img
                        src="/images/EclipSecLogo.png"
                        alt="EclipSec"
                        className="w-full h-full object-contain"
                    />
                </div>
            </div>

            {/* Technical domain tags on corners */}
            <div className="hidden sm:flex absolute top-5 left-5 px-2.5 py-1 rounded bg-surface/90 border border-border text-[11px] font-code text-text-muted">
                01 // SEGURIDAD
            </div>
            <div className="hidden sm:flex absolute top-5 right-5 px-2.5 py-1 rounded bg-surface/90 border border-border text-[11px] font-code text-text-muted">
                02 // GRC
            </div>
            <div className="hidden sm:flex absolute bottom-5 left-5 px-2.5 py-1 rounded bg-surface/90 border border-border text-[11px] font-code text-text-muted">
                03 // CONTINUIDAD
            </div>
            <div className="hidden sm:flex absolute bottom-5 right-5 px-2.5 py-1 rounded bg-surface/90 border border-border text-[11px] font-code text-primary font-semibold">
                04 // DEVSECOPS
            </div>
        </div>
    );
};

export default HeroVisual;
