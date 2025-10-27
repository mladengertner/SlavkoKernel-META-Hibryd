import React from 'react';
import { GenerationPhase } from '../types/orchestration';

const StatusIcon: React.FC = () => (
    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center border-2 border-primary text-primary">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m12 3-7 12h14l-7-12z"></path><path d="M5 15v4"></path><path d="M19 15v4"></path><path d="M9 22h6"></path>
        </svg>
    </div>
);

const LoadingIcon: React.FC = () => (
  <div className="w-10 h-10 rounded-full bg-accent-yellow/20 flex items-center justify-center border-2 border-accent-yellow text-accent-yellow animate-pulse-slow">
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m12 8-2 4 2 4 2-4-2-4z"/><path d="M20 12h2"/><path d="M2 12h2"/><path d="M12 2v2"/><path d="M12 20v2"/>
      </svg>
  </div>
);

const SealIcon: React.FC = () => (
    <div className="w-10 h-10 rounded-full bg-accent-green/20 flex items-center justify-center border-2 border-accent-green text-accent-green">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
            <path d="m9 12 2 2 4-4"></path>
        </svg>
    </div>
);

const ErrorIcon: React.FC = () => (
  <div className="w-10 h-10 rounded-full bg-danger/20 flex items-center justify-center border-2 border-danger text-danger">
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
  </div>
);


interface AIStatusBannerProps {
  phase: GenerationPhase;
  isLoading: boolean;
  verdict?: string;
  error?: string;
}

export const AIStatusBanner: React.FC<AIStatusBannerProps> = ({ phase, isLoading, verdict, error }) => {
  const getStatusContent = () => {
    if (isLoading) {
      return {
        icon: <LoadingIcon />,
        title: <span className="text-accent-yellow animate-pulse-fast">DEPLOYMENT IN PROGRESS</span>,
        subtitle: "one-CLI deploy active...",
      };
    }
    if (phase === GenerationPhase.ERROR) {
      return {
        icon: <ErrorIcon />,
        title: <span className="text-danger">DEPLOYMENT INTERRUPTED</span>,
        subtitle: error || "Kernel anomaly detected.",
      };
    }
    if (phase === GenerationPhase.COMPLETED) {
      return {
        icon: <SealIcon />,
        title: <span className="text-accent-green">DEPLOYMENT COMPLETE</span>,
        subtitle: verdict || "Presuda delivered.",
      };
    }
    return {
      icon: <StatusIcon />,
      title: "ORACLE DORMANT",
      subtitle: "Awaiting new deployment.",
    };
  };

  const { icon, title, subtitle } = getStatusContent();

  return (
    <div className="p-4 rounded-lg bg-surface backdrop-blur-sm glow-border flex items-center gap-4">
        {icon}
        <div>
            <p className="text-base font-semibold">
                {title}
            </p>
            <p className="text-sm text-text-muted">
                {subtitle}
            </p>
        </div>
    </div>
  );
};