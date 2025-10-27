// components/Visualization/ProgressiveBlur.tsx

import React from 'react';

interface ProgressiveBlurProps {
  children: React.ReactNode;
  blurAmount: number; // 0-100
}

export const ProgressiveBlur: React.FC<ProgressiveBlurProps> = ({ children, blurAmount }) => {
  const clampedBlur = Math.max(0, Math.min(100, blurAmount));
  const filterStyle = clampedBlur > 0 ? `blur(${clampedBlur / 10}px)` : 'none'; // Map 0-100 to 0-10px blur

  return (
    <div style={{ filter: filterStyle, transition: 'filter 0.3s ease-out' }}>
      {children}
    </div>
  );
};