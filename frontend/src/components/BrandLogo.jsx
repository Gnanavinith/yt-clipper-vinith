import React from 'react'

export function BrandMark({ size = 32, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="YT Clipper logo mark"
      className={className}
    >
      <rect width="64" height="64" rx="16" fill="#E8401F" />
      <rect x="19" y="10" width="26" height="44" rx="6" fill="none" stroke="#FFFFFF" strokeWidth="4" />
      <path d="M28 24l12 8-12 8z" fill="#FFFFFF" />
    </svg>
  )
}

export default function BrandLogo({ markSize = 32, textClassName = 'text-lg sm:text-xl', showTagline = false }) {
  return (
    <span className="inline-flex items-center gap-2.5 sm:gap-3 min-w-0">
      <BrandMark size={markSize} className="shrink-0 shadow-sm shadow-[#E8401F]/30 rounded-[25%]" />
      <span className="flex items-baseline gap-2 min-w-0">
        <span
          className={`font-bold tracking-[-0.03em] leading-none text-white whitespace-nowrap ${textClassName}`}
          style={{ fontFamily: "'Space Grotesk', Inter, sans-serif" }}
        >
          YT <span style={{ color: '#FF6A4D' }}>Clipper</span>
        </span>
        {showTagline && (
          <span className="hidden md:inline text-xs font-medium text-gray-400 truncate">
            Shorts &amp; Reels
          </span>
        )}
      </span>
    </span>
  )
}
