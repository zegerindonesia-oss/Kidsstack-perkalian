import React from 'react';
import { motion } from 'framer-motion';

interface MonsterArtworkProps {
  variant?: 'spiky' | 'golem' | 'horned' | 'dragon' | 'king';
  state?: 'idle' | 'hit' | 'tamed';
  size?: number;
  label?: string;
}

export const MonsterArtwork: React.FC<MonsterArtworkProps> = ({
  variant = 'spiky',
  state = 'idle',
  size = 96,
  label,
}) => {
  const palette = {
    spiky: { body: '#F43F5E', accent: '#FB7185', dark: '#9F1239' },
    golem: { body: '#0EA5E9', accent: '#38BDF8', dark: '#075985' },
    horned: { body: '#10B981', accent: '#34D399', dark: '#065F46' },
    dragon: { body: '#F59E0B', accent: '#FBBF24', dark: '#92400E' },
    king: { body: '#6366F1', accent: '#818CF8', dark: '#3730A3' },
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
            ? { y: [0, -6, 0], scale: [1, 1.04, 1] }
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
        {/* Ambient shadow */}
        <ellipse cx="60" cy="108" rx="30" ry="6" fill="#0F172A" fillOpacity="0.1" />

        {/* Spiky star silhouette */}
        <path
          d="M60 12L72 28L92 22L88 42L106 54L92 70L98 90L78 88L68 104L52 94L34 102L36 82L16 74L28 56L16 38L36 36L42 16L60 26V12Z"
          fill={isTamed ? '#10B981' : palette.body}
          stroke={isTamed ? '#065F46' : palette.dark}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Inner highlight */}
        <circle
          cx="60"
          cy="60"
          r="26"
          fill={isTamed ? '#34D399' : palette.accent}
          fillOpacity="0.45"
        />

        {/* Eyes */}
        {isTamed ? (
          <>
            <path d="M44 56C46 51 52 51 54 56" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M66 56C68 51 74 51 76 56" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
          </>
        ) : isHit ? (
          <>
            <path d="M44 52L52 60M52 52L44 60" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M68 52L76 60M76 52L68 60" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="49" cy="56" r="6.5" fill="#FFFFFF" />
            <circle cx="71" cy="56" r="6.5" fill="#FFFFFF" />
            <circle cx="50.5" cy="56.5" r="3.2" fill="#0F172A" />
            <circle cx="72.5" cy="56.5" r="3.2" fill="#0F172A" />
            {/* Cheeky determined eyebrows */}
            <path d="M42 46L55 50" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
            <path d="M78 46L65 50" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
          </>
        )}

        {/* Mouth */}
        {isTamed ? (
          <path d="M49 69C53 76 67 76 71 69" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
        ) : isHit ? (
          <circle cx="60" cy="72" r="5" fill="#0F172A" />
        ) : (
          <path d="M50 72Q60 66 70 72" stroke="#0F172A" strokeWidth="3.2" strokeLinecap="round" />
        )}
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
      {/* Left geometric companion */}
      <svg width="44" height="44" viewBox="0 0 64 64" fill="none">
        <rect x="8" y="14" width="48" height="42" rx="18" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2.5" />
        <circle cx="24" cy="34" r="3.5" fill="#0F172A" />
        <circle cx="40" cy="34" r="3.5" fill="#0F172A" />
        <path d="M27 42C29 45 35 45 37 42" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      {/* Center hero spiky companion */}
      <svg width="56" height="56" viewBox="0 0 80 80" fill="none">
        <path
          d="M40 6L49 18L64 14L61 29L74 38L63 50L67 65L52 63L45 74L34 67L21 72L23 57L9 51L18 39L10 26L24 24L29 10L40 17V6Z"
          fill="#F43F5E"
          stroke="#9F1239"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="38" r="4.5" fill="#FFFFFF" />
        <circle cx="48" cy="38" r="4.5" fill="#FFFFFF" />
        <circle cx="33" cy="38" r="2.2" fill="#0F172A" />
        <circle cx="49" cy="38" r="2.2" fill="#0F172A" />
        <path d="M34 49C37 52 43 52 46 49" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      {/* Right geometric companion */}
      <svg width="44" height="44" viewBox="0 0 64 64" fill="none">
        <path d="M32 10C46 10 54 24 54 38C54 49 45 56 32 56C19 56 10 49 10 38C10 24 18 10 32 10Z" fill="#D1FAE5" stroke="#059669" strokeWidth="2.5" />
        <circle cx="24" cy="35" r="3.5" fill="#0F172A" />
        <circle cx="40" cy="35" r="3.5" fill="#0F172A" />
        <path d="M27 43C29 46 35 46 37 43" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </div>
  );
};
