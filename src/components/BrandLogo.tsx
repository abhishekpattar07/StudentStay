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
        {/* Crisp rounded squircle mark frame */}
        <rect
          width="48"
          height="48"
          rx="13"
          fill={isDark ? '#1A5241' : '#10372C'}
        />

        {/* Subtle warm-cream inner roof base shadow for depth */}
        <path
          d="M12.5 23.5V35.2C12.5 36.75 13.75 38 15.3 38H32.7C34.25 38 35.5 36.75 35.5 35.2V23.5L24 28.8L12.5 23.5Z"
          fill="#FAF7F0"
        />

        {/* Negative-space doorway arch */}
        <path
          d="M20.25 38V31.75C20.25 29.68 21.93 28 24 28C26.07 28 27.75 29.68 27.75 31.75V38H20.25Z"
          fill={isDark ? '#1A5241' : '#10372C'}
        />

        {/* Bold architectural graduation-cap / roofline */}
        <path
          d="M24 9.5L7.5 18.2L24 26.2L40.5 18.2L24 9.5Z"
          fill="#E87932"
        />

        {/* Crisp corner highlight facet on cap for optical craft */}
        <path
          d="M24 9.5L40.5 18.2L24 21.6V9.5Z"
          fill="#F29452"
          fillOpacity="0.45"
        />

        {/* Bold geometric tassel node (reads cleanly even at 16px) */}
        <rect x="37.2" y="19.8" width="3" height="8" rx="1.5" fill="#E87932" />
        <circle cx="38.7" cy="29.4" r="2.2" fill="#FAF7F0" />
      </svg>

      {showText && (
        <div>
          <div
            className={`font-heading text-[19px] font-extrabold leading-none tracking-[-0.03em] ${
              isDark ? 'text-white' : 'text-[#10372C]'
            }`}
          >
            Student
            <span className={isDark ? 'text-[#E87932]' : 'text-[#C65D24]'}>
              Stay
            </span>
          </div>
          {tagline && (
            <div
              className={`mt-0.5 hidden text-[11px] font-medium leading-tight xl:block ${
                isDark ? 'text-[#D4DDD8]' : 'text-[#5B635D]'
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
