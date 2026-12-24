import React from 'react';
import { motion } from 'framer-motion';

interface MonsterArtworkProps {
  variant?: 'spiky' | 'golem' | 'horned' | 'dragon' | 'king';
  state?: 'idle' | 'hit' | 'tamed';
  size?: number;
  label?: string;
}

// 100% Original KidStack Friendly Space-Bot ("Bos Angka") Artwork
export const MonsterArtwork: React.FC<MonsterArtworkProps> = ({
  variant = 'spiky',
  state = 'idle',
  size = 96,
  label,
}) => {
  const palette = {
    spiky: { shell: '#2563EB', visor: '#0F172A', glow: '#38BDF8', badge: '#F43F5E' },
    golem: { shell: '#0EA5E9', visor: '#0F172A', glow: '#7DD3FC', badge: '#F59E0B' },
    horned: { shell: '#10B981', visor: '#0F172A', glow: '#6EE7B7', badge: '#2563EB' },
    dragon: { shell: '#F59E0B', visor: '#0F172A', glow: '#FDE68A', badge: '#F43F5E' },
    king: { shell: '#6366F1', visor: '#0F172A', glow: '#A5B4FC', badge: '#10B981' },
  }[variant];

  const isTamed = state === 'tamed';
  const isHit = state === 'hit';

  return (
    <motion.div
      className="relative inline-flex flex-col items-center justify-center select-none"
      animate={
        isHit
          ? { x: [-8, 8, -5, 5, 0], scale: [1, 0.92, 1.05, 1] }
          : isTamed
            ? { y: [0, -7, 0], scale: [1, 1.05, 1] }
            : { y: [0, -4, 0] }
      }
      transition={
        isHit
          ? { duration: 0.35 }
          : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
      }
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Ground shadow */}
        <ellipse cx="60" cy="109" rx="28" ry="5.5" fill="#0F172A" fillOpacity="0.1" />

        {/* Antenna */}
        <line x1="60" y1="26" x2="60" y2="12" stroke={isTamed ? '#059669' : palette.shell} strokeWidth="4" strokeLinecap="round" />
        <circle cx="60" cy="11" r="5" fill={isTamed ? '#10B981' : palette.badge} />

        {/* Ear Pods */}
        <rect x="14" y="48" width="10" height="24" rx="5" fill={isTamed ? '#059669' : palette.badge} />
        <rect x="96" y="48" width="10" height="24" rx="5" fill={isTamed ? '#059669' : palette.badge} />

        {/* Bot Helmet Head */}
        <rect
          x="22"
          y="26"
          width="76"
          height="68"
          rx="24"
          fill={isTamed ? '#10B981' : palette.shell}
        />
        {/* Subtle top highlight */}
        <rect
          x="32"
          y="31"
          width="56"
          height="8"
          rx="4"
          fill="#FFFFFF"
          fillOpacity="0.22"
        />

        {/* Dark Visor Screen */}
        <rect x="31" y="43" width="58" height="36" rx="14" fill={palette.visor} />

        {/* LED Eyes inside Visor */}
        {isTamed ? (
          <>
            <path d="M42 60C44 54 50 54 52 60" stroke="#34D399" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M68 60C70 54 76 54 78 60" stroke="#34D399" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M53 69C56 73 64 73 67 69" stroke="#34D399" strokeWidth="3" strokeLinecap="round" />
          </>
        ) : isHit ? (
          <>
            <path d="M43 54L51 62M51 54L43 62" stroke="#FB7185" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M69 54L77 62M77 54L69 62" stroke="#FB7185" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="60" cy="70" r="3.5" fill="#FB7185" />
          </>
        ) : (
          <>
            <rect x="42" y="54" width="10" height="12" rx="5" fill={palette.glow} />
            <rect x="68" y="54" width="10" height="12" rx="5" fill={palette.glow} />
            <circle cx="45" cy="57" r="2" fill="#FFFFFF" />
            <circle cx="71" cy="57" r="2" fill="#FFFFFF" />
            <path d="M54 70H66" stroke={palette.glow} strokeWidth="2.8" strokeLinecap="round" />
          </>
        )}

        {/* Base Thruster */}
        <rect x="44" y="94" width="32" height="8" rx="4" fill="#334155" />
      </svg>

      {label && (
        <span className="mt-1 px-2.5 py-0.5 rounded-full bg-slate-900 text-white font-math text-xs font-bold tracking-wide">
          {label}
        </span>
      )}
    </motion.div>
  );
};

export const OnboardingTrio: React.FC = () => {
  return (
    <div className="flex items-end justify-center gap-3 py-2" aria-hidden="true">
      {/* Mini Bot 1 */}
      <svg width="42" height="42" viewBox="0 0 64 64" fill="none">
        <rect x="10" y="14" width="44" height="38" rx="14" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2.5" />
        <rect x="17" y="24" width="30" height="18" rx="8" fill="#0F172A" />
        <circle cx="26" cy="33" r="3" fill="#38BDF8" />
        <circle cx="38" cy="33" r="3" fill="#38BDF8" />
      </svg>
      {/* Center Hero KidStack Bot */}
      <svg width="56" height="56" viewBox="0 0 80 80" fill="none">
        <line x1="40" y1="16" x2="40" y2="7" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" />
        <circle cx="40" cy="6" r="3.5" fill="#F59E0B" />
        <rect x="12" y="16" width="56" height="50" rx="18" fill="#2563EB" />
        <rect x="20" y="28" width="40" height="24" rx="10" fill="#0F172A" />
        <circle cx="31" cy="40" r="4" fill="#38BDF8" />
        <circle cx="49" cy="40" r="4" fill="#38BDF8" />
        <path d="M36 47C38 49.5 42 49.5 44 47" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      {/* Mini Bot 2 */}
      <svg width="42" height="42" viewBox="0 0 64 64" fill="none">
        <rect x="10" y="14" width="44" height="38" rx="14" fill="#D1FAE5" stroke="#059669" strokeWidth="2.5" />
        <rect x="17" y="24" width="30" height="18" rx="8" fill="#0F172A" />
        <circle cx="26" cy="33" r="3" fill="#34D399" />
        <circle cx="38" cy="33" r="3" fill="#34D399" />
      </svg>
    </div>
  );
};
