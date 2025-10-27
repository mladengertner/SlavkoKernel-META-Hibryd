import React from 'react';

export const Logo: React.FC<{ className?: string }> = ({ className }) => (
  <svg 
    width="40" 
    height="40" 
    viewBox="0 0 48 48" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <defs>
      <linearGradient id="logo-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{ stopColor: 'var(--primary-hover)', stopOpacity: 1 }} />
        <stop offset="100%" style={{ stopColor: 'var(--primary)', stopOpacity: 1 }} />
      </linearGradient>
    </defs>
    <path 
      d="M24 4L44 24L24 44L4 24L24 4Z" 
      stroke="url(#logo-gradient)" 
      strokeWidth="3" 
      strokeLinejoin="round"
    />
    <path 
      d="M32 16L24 24L16 16L24 8L32 16Z" 
      fill="var(--primary)" 
      stroke="var(--primary-hover)" 
      strokeWidth="1.5"
    />
     <path 
      d="M26 22L22 30L25 30L29 22L26 22Z" 
      fill="white"
    />
  </svg>
);