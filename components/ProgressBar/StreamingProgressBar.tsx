


import React, { useEffect, useState } from 'react';

interface OverallProgressBarProps {
  progress: {
    current: number;
    total: number;
    percentage: number;
    phase: 'initializing' | 'generating' | 'validating' | 'measuring' | 'complete';
    estimatedTimeRemaining?: number;
  };
  totalDurationMs?: number; // New prop for total duration
}

const phaseConfig = {
  initializing: { color: 'var(--brand-primary)', icon: '🔄', label: 'Initializing' }, // New brand-primary
  generating: { color: 'var(--brand-accent-green)', icon: '✨', label: 'Generating' }, // New accent green
  validating: { color: 'var(--brand-accent-orange)', icon: '🔍', label: 'Validating' }, // New accent orange
  measuring: { color: 'var(--brand-accent-purple)', icon: '📊', label: 'Measuring' }, // New accent purple
  complete: { color: 'var(--brand-primary)', icon: '✅', label: 'Complete' } // New brand-primary
};

export const OverallProgressBar: React.FC<OverallProgressBarProps> = ({ progress, totalDurationMs }) => {
  const [displayPercentage, setDisplayPercentage] = useState(0);
  const config = phaseConfig[progress.phase];

  // Smooth percentage animation
  useEffect(() => {
    const timer = setTimeout(() => {
      setDisplayPercentage(progress.percentage);
    }, 50);
    return () => clearTimeout(timer);
  }, [progress.percentage]);

  const formatTime = (ms?: number) => {
    if (ms === null || ms === undefined) return '—';
    const seconds = Math.floor(ms / 1000);
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    return `${minutes}m ${seconds % 60}s`;
  };
  
  if (progress.phase === 'complete') {
    return null; // This component will not render if the overall phase is complete
  }

  return (
    <div 
      className="p-4 rounded-xl shadow-lg border border-brand-border" 
      style={{ background: 'linear-gradient(135deg, var(--brand-surface) 0%, var(--brand-bg) 100%)' }}
    >
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center gap-2">
          <span
            key={progress.phase}
            className="text-2xl inline-block animate-icon-enter"
          >
            {config.icon}
          </span>
          <span className="font-semibold text-sm uppercase tracking-wide" style={{ color: config.color }}>
            {config.label}
          </span>
        </div>
        
        <div className="flex items-center gap-4 text-xs text-brand-text-muted">
          <span className="font-bold text-lg text-brand-text">
            {displayPercentage.toFixed(1)}%
          </span>
          <span>
            ETA: {formatTime(progress.estimatedTimeRemaining)}
          </span>
        </div>
      </div>

      <div className="relative h-2 bg-white/10 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full relative overflow-hidden transition-all duration-300 ease-out"
          style={{ backgroundColor: config.color, width: `${displayPercentage}%` }}
        >
          <div
            className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"
          />
        </div>
      </div>

      <div className="mt-2 text-xs text-brand-text-muted text-right">
        <span>Phase {progress.current} of {progress.total}</span>
      </div>
    </div>
  );
};