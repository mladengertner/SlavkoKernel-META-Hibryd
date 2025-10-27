import React, { useEffect, useRef, useMemo } from 'react';
import { OrchestrationState } from '../types/orchestration';
import { CLIDeployView } from './CLIDeployTerminal';

interface CLISessionReplayModalProps {
  orchestration?: OrchestrationState | null;
  onClose: () => void;
}

export const CLISessionReplayModal: React.FC<CLISessionReplayModalProps> = ({ orchestration, onClose }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  // session identifier fallback: prefer replayToken or orchestration.id
  const sessionId = useMemo(() => {
    if (!orchestration) return 'unknown';
    // @ts-ignore - Assuming orchestration may have these properties in the future
    return orchestration.replayToken ?? orchestration.id ?? String(Math.floor((orchestration.totalDurationMs ?? 0) % 100000));
  }, [orchestration]);

  // disable background scroll while modal open
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, []);

  // focus management and Escape key handling
  useEffect(() => {
    // initial focus
    closeButtonRef.current?.focus();

    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
      // optional: trap focus (simple two-element trap)
      if (e.key === 'Tab' && containerRef.current) {
        const focusable = containerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement as HTMLElement | null;
        if (e.shiftKey && active === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!orchestration) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in-fast"
      onClick={onClose}
      role="presentation"
      aria-hidden={false}
    >
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cli-replay-title"
        onClick={(e) => e.stopPropagation()}
        className="bg-brand-surface border border-brand-border rounded-xl shadow-2xl w-full max-w-2xl lg:max-w-3xl xl:max-w-4xl h-[90vh] m-4 p-6 text-left transform transition-all animate-fade-in-slow flex flex-col"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="cli-replay-title" className="text-sm font-semibold uppercase tracking-widest text-brand-text-muted mb-1">
              SlavkoKernel™ CLI Replay
            </h2>
            <h3 className="text-2xl font-bold text-brand-text">
              Deployment Session <span className="text-brand-primary">#{sessionId}</span> complete
            </h3>
          </div>

          <div className="ml-auto flex items-start gap-2">
            <button
              ref={closeButtonRef}
              onClick={onClose}
              aria-label="Close replay"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-brand-text-muted hover:text-white focus:outline-none focus:ring-2 focus:ring-brand-primary"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="mt-4 flex-grow overflow-y-auto custom-scrollbar pr-2" role="region" aria-label="CLI replay content">
          <CLIDeployView orchestration={orchestration} isReplay={true} />
        </div>

        <div className="mt-4">
          <button
            onClick={onClose}
            className="w-full mt-2 px-4 py-2 text-sm font-medium text-white bg-brand-primary rounded-lg hover:bg-brand-primary-hover transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-brand-surface focus:ring-brand-primary"
          >
            Close Replay
          </button>
        </div>
      </div>
    </div>
  );
};