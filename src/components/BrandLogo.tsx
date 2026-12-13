import React from 'react';

interface BrandLogoProps {
  variant?: 'full' | 'icon' | 'social';
  tone?: 'dark' | 'light';
  showSlogan?: boolean;
  compact?: boolean;
  className?: string;
}

export const BrandLogoMark: React.FC<{ size?: number; tone?: 'dark' | 'light' }> = ({
  size = 44,
  tone = 'dark',
}) => {
  const aStroke = tone === 'dark' ? '#FFFFFF' : '#111214';
  const towerFill = tone === 'dark' ? '#27272A' : '#E4E4E7';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      {/* Architectural tower silhouettes tucked under roof */}
      <rect x="20" y="30" width="6" height="17" rx="1" fill={towerFill} />
      <rect x="38" y="28" width="6" height="19" rx="1" fill={towerFill} />
      <rect x="28.5" y="23" width="7" height="24" rx="1" fill="#EA580C" opacity="0.9" />

      {/* Pitched construction roof structure */}
      <path
        d="M8 28L32 9L56 28"
        stroke="#F97316"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Roof chimney detail */}
      <path d="M40 14.5V9.5H46V19.5" fill="#EA580C" />

      {/* Bold customised letter A representing AJALA */}
      <path
        d="M17 48L32 17L47 48"
        stroke={aStroke}
        strokeWidth="5.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22.5 39H41.5"
        stroke="#F97316"
        strokeWidth="4.4"
        strokeLinecap="round"
      />

      {/* Sweeping dynamic foundation arc */}
      <path
        d="M10 54C23 48.5 41 48.5 54 54"
        stroke="#F97316"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </svg>
  );
};

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'full',
  tone = 'dark',
  showSlogan = false,
  compact = false,
  className = '',
}) => {
  if (variant === 'icon') {
    return (
      <div
        className={`inline-flex items-center justify-center rounded-xl ${
          tone === 'dark' ? 'bg-zinc-950 border border-zinc-800' : 'bg-white border border-zinc-200'
        } p-2 ${className}`}
      >
        <BrandLogoMark size={38} tone={tone} />
      </div>
    );
  }

  if (variant === 'social') {
    return (
      <div
        className={`inline-flex flex-col items-center justify-center rounded-2xl bg-zinc-950 border border-zinc-800 p-5 w-40 h-40 ${className}`}
      >
        <BrandLogoMark size={60} tone="dark" />
        <span className="mt-2 font-display text-base font-extrabold tracking-wider text-white whitespace-nowrap leading-none">
          AJALA
        </span>
        <span className="mt-1 font-display text-[9px] font-bold tracking-[0.16em] text-white whitespace-nowrap">
          BUILDING MATERIALS
        </span>
        <span className="mt-1 text-[8px] font-medium italic text-orange-400 whitespace-nowrap">
          BUILD BETTER... LIVE BETTER...
        </span>
      </div>
    );
  }

  const primaryText = tone === 'dark' ? 'text-white' : 'text-zinc-950';
  const sloganText = tone === 'dark' ? 'text-orange-400' : 'text-orange-600';

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <BrandLogoMark size={compact ? 38 : 48} tone={tone} />
      <div className="flex flex-col leading-none">
        <span
          className={`font-display font-extrabold tracking-wide ${primaryText} ${
            compact ? 'text-lg sm:text-xl' : 'text-2xl sm:text-[26px]'
          } whitespace-nowrap`}
        >
          AJALA
        </span>
        <span
          className={`font-display font-bold tracking-[0.14em] ${primaryText} ${
            compact ? 'text-[9px] sm:text-[10px]' : 'text-[11px]'
          } whitespace-nowrap mt-0.5`}
        >
          BUILDING MATERIALS
        </span>
        {showSlogan && (
          <span className={`mt-1 text-[10px] font-semibold italic tracking-wide ${sloganText} whitespace-nowrap`}>
            BUILD BETTER... LIVE BETTER...
          </span>
        )}
      </div>
    </div>
  );
};
