import React from 'react';

interface IconProps {
  className?: string;
}

/**
 * Main CODEBUDDY Brand Emblem:
 * Friendly companion visor head combined with </> coding brackets.
 */
export const CodeBuddyMark: React.FC<IconProps> = ({ className = 'w-10 h-10' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="cb-main-grad" x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#1E3A8A" />
        <stop offset="52%" stopColor="#2563EB" />
        <stop offset="100%" stopColor="#06B6D4" />
      </linearGradient>
      <linearGradient id="cb-visor-grad" x1="16" y1="22" x2="48" y2="44" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0B132B" />
        <stop offset="100%" stopColor="#1E1B4B" />
      </linearGradient>
    </defs>
    {/* Companion Antenna / Spark */}
    <path d="M32 6V12" stroke="#06B6D4" strokeWidth="3.5" strokeLinecap="round" />
    <circle cx="32" cy="5.5" r="3" fill="#7C3AED" />
    {/* Friendly Rounded Companion Head */}
    <rect x="8" y="12" width="48" height="44" rx="16" fill="url(#cb-main-grad)" />
    {/* Companion Side Ear Nodes */}
    <rect x="3" y="27" width="5" height="14" rx="2.5" fill="#7C3AED" />
    <rect x="56" y="27" width="5" height="14" rx="2.5" fill="#06B6D4" />
    {/* Inner Visor Screen */}
    <rect x="14" y="19" width="36" height="28" rx="10" fill="url(#cb-visor-grad)" />
    {/* Coding Brackets </> forming a friendly expression */}
    <path
      d="M24 28L19 33L24 38"
      stroke="#38BDF8"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M40 28L45 33L40 38"
      stroke="#38BDF8"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M34.5 26.5L29.5 39.5"
      stroke="#A78BFA"
      strokeWidth="2.8"
      strokeLinecap="round"
    />
    {/* Subtle friendly smile curve below code eyes */}
    <path
      d="M26 42.5C28 44 36 44 38 42.5"
      stroke="#22D3EE"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  </svg>
);

export const CodeBuddyWordmark: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'md' }) => {
  const iconSize = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-12 h-12' : 'w-9 h-9';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <CodeBuddyMark className={iconSize} />
      <span
        className={`font-display font-bold tracking-tight ${textSize} text-slate-900 dark:text-white`}
      >
        CODE<span className="text-blue-600 dark:text-cyan-400">BUDDY</span>
      </span>
    </span>
  );
};

/**
 * 1. Learning Mode Icon: Open book with coding brackets
 */
export const LearningModeIcon: React.FC<IconProps> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="lm-bg" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#1D4ED8" />
        <stop offset="100%" stopColor="#0EA5E9" />
      </linearGradient>
    </defs>
    <rect x="4" y="4" width="56" height="56" rx="16" fill="url(#lm-bg)" fillOpacity="0.14" />
    <path
      d="M12 18C12 15.7909 13.7909 14 16 14H28C30.2091 14 32 15.7909 32 18V48C32 46.3431 30.6569 45 29 45H16C13.7909 45 12 43.2091 12 41V18Z"
      fill="#2563EB"
      fillOpacity="0.2"
      stroke="#2563EB"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <path
      d="M52 18C52 15.7909 50.2091 14 48 14H36C33.7909 14 32 15.7909 32 18V48C32 46.3431 33.3431 45 35 45H48C50.2091 45 52 43.2091 52 41V18Z"
      fill="#06B6D4"
      fillOpacity="0.2"
      stroke="#06B6D4"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <path d="M22 25L17.5 29.5L22 34" stroke="#1E40AF" className="dark:stroke-sky-300" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M42 25L46.5 29.5L42 34" stroke="#0891B2" className="dark:stroke-cyan-300" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M33.5 24L30.5 35" stroke="#7C3AED" className="dark:stroke-purple-300" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

/**
 * 2. Teaching Mode Icon: AI Teacher / Graduation Cap
 */
export const TeachingModeIcon: React.FC<IconProps> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="tm-bg" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#7C3AED" />
        <stop offset="100%" stopColor="#3B82F6" />
      </linearGradient>
    </defs>
    <rect x="4" y="4" width="56" height="56" rx="16" fill="url(#tm-bg)" fillOpacity="0.14" />
    <path
      d="M32 15L10 25L32 35L54 25L32 15Z"
      fill="#7C3AED"
      fillOpacity="0.22"
      stroke="#7C3AED"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <path
      d="M19 30V41C19 44.5 24.8203 48 32 48C39.1797 48 45 44.5 45 41V30"
      stroke="#2563EB"
      className="dark:stroke-blue-400"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M51 27V40" stroke="#06B6D4" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="51" cy="42.5" r="2.5" fill="#06B6D4" />
    <path d="M27.5 39.5L30.5 42.5L36.5 36.5" stroke="#7C3AED" className="dark:stroke-purple-300" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * 3. Practice Mode Icon: Coding Terminal with a Checklist
 */
export const PracticeModeIcon: React.FC<IconProps> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <rect x="4" y="4" width="56" height="56" rx="16" fill="#06B6D4" fillOpacity="0.14" />
    <rect x="11" y="13" width="42" height="38" rx="8" fill="#0F172A" fillOpacity="0.08" stroke="#0891B2" strokeWidth="2.5" />
    <path d="M11 22H53" stroke="#0891B2" strokeWidth="2.2" />
    <circle cx="17" cy="17.5" r="1.6" fill="#06B6D4" />
    <circle cx="22.5" cy="17.5" r="1.6" fill="#3B82F6" />
    <circle cx="28" cy="17.5" r="1.6" fill="#7C3AED" />
    <path d="M18 29L22 33L18 37" stroke="#2563EB" className="dark:stroke-cyan-300" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M28 31L31.5 34.5L38 28" stroke="#059669" className="dark:stroke-emerald-400" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M28 41.5L31.5 45L38 38.5" stroke="#059669" className="dark:stroke-emerald-400" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M41 31H47" stroke="#0891B2" className="dark:stroke-cyan-300" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M41 42H47" stroke="#0891B2" className="dark:stroke-cyan-300" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

/**
 * 4. Code Analysis Mode Icon: Code Window with Magnifying Glass
 */
export const CodeAnalysisIcon: React.FC<IconProps> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <rect x="4" y="4" width="56" height="56" rx="16" fill="#2563EB" fillOpacity="0.14" />
    <rect x="11" y="13" width="36" height="32" rx="7" stroke="#2563EB" strokeWidth="2.5" />
    <path d="M18 22H29" stroke="#7C3AED" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M18 29H25" stroke="#06B6D4" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M18 36H27" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="40" cy="36" r="10" fill="#0F172A" fillOpacity="0.12" stroke="#7C3AED" strokeWidth="2.8" />
    <path d="M47.5 43.5L54 50" stroke="#7C3AED" strokeWidth="3.2" strokeLinecap="round" />
    <path d="M37 36H43" stroke="#06B6D4" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M40 33V39" stroke="#06B6D4" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

/**
 * 5. Interactive Learning Icon: Dialogue Assistant with Code Brackets
 */
export const InteractiveLearningIcon: React.FC<IconProps> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <rect x="4" y="4" width="56" height="56" rx="16" fill="#7C3AED" fillOpacity="0.14" />
    <path
      d="M12 18C12 14.6863 14.6863 12 18 12H46C49.3137 12 52 14.6863 52 18V38C52 41.3137 49.3137 44 46 44H26L15 52V44H18C14.6863 44 12 41.3137 12 38V18Z"
      fill="#7C3AED"
      fillOpacity="0.16"
      stroke="#7C3AED"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <path d="M25 23L20 28L25 33" stroke="#2563EB" className="dark:stroke-cyan-300" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M39 23L44 28L39 33" stroke="#2563EB" className="dark:stroke-cyan-300" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M34 21.5L30 34.5" stroke="#06B6D4" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

/**
 * 6. Student Dashboard Icon: Mastery Gauge & Progress Grid
 */
export const StudentDashboardIcon: React.FC<IconProps> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <rect x="4" y="4" width="56" height="56" rx="16" fill="#0EA5E9" fillOpacity="0.14" />
    <rect x="13" y="13" width="17" height="17" rx="4" stroke="#2563EB" strokeWidth="2.5" />
    <rect x="34" y="13" width="17" height="11" rx="4" stroke="#7C3AED" strokeWidth="2.5" />
    <rect x="13" y="34" width="17" height="17" rx="4" stroke="#06B6D4" strokeWidth="2.5" />
    <rect x="34" y="28" width="17" height="23" rx="4" fill="#2563EB" fillOpacity="0.18" stroke="#2563EB" strokeWidth="2.5" />
    <path d="M39 44L42 38L45 41L48 34" stroke="#06B6D4" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
