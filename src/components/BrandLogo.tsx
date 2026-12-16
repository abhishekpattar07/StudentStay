import React from 'react';

export function BrandLogo({
  size = 38,
  showText = true,
  tagline,
  variant = 'light',
}: {
  size?: number;
  showText?: boolean;
  tagline?: string;
  variant?: 'light' | 'dark';
}) {
  const isDark = variant === 'dark';
  return (
    <div className="flex items-center gap-2.5">
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Graduation Cap */}
        <path
          d="M24 6L4 15.5L24 25L44 15.5L24 6Z"
          fill="#F58220"
        />
        <path
          d="M40 17.5V27"
          stroke="#E66E0B"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="40" cy="28" r="2.2" fill="#E66E0B" />
        {/* House Silhouette */}
        <path
          d="M12 24.5V39C12 40.1 12.9 41 14 41H34C35.1 41 36 40.1 36 39V24.5L24 30L12 24.5Z"
          fill={isDark ? '#FFFFFF' : '#111214'}
        />
        <rect
          x="20.5"
          y="32"
          width="7"
          height="9"
          rx="1.5"
          fill={isDark ? '#111214' : '#FFFFFF'}
        />
      </svg>

      {showText && (
        <div>
          <div
            className={`font-heading text-lg font-extrabold leading-tight ${
              isDark ? 'text-white' : 'text-[#111214]'
            }`}
          >
            Student<span className="text-[#F58220]">Stay</span>
          </div>
          {tagline && (
            <div
              className={`hidden text-[11px] xl:block ${
                isDark ? 'text-[#A1A1AA]' : 'text-[#6B7280]'
              }`}
            >
              {tagline}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
