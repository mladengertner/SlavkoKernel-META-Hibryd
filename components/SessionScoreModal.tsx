import React from 'react';
import { SessionScoreData } from '../hooks/useFileViewerTelemetry';

interface SessionScoreModalProps {
  scoreData: SessionScoreData;
  onClose: () => void;
}

const ScoreComponent: React.FC<{ label: string; value: string | number; description: string }> = ({ label, value, description }) => (
    <div className="group relative p-3 bg-brand-bg rounded-lg border border-brand-border text-center">
        <p className="text-xs text-brand-text-muted">{label}</p>
        <p className="text-2xl font-bold text-brand-primary">{value}</p>
        <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-48 p-2 bg-brand-surface text-brand-text-muted text-xs rounded-lg border border-brand-border shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20 animate-tooltip-fade-in">
            {description}
        </div>
    </div>
);

export const SessionScoreModal: React.FC<SessionScoreModalProps> = ({ scoreData, onClose }) => {
    const { finalScore, title, components } = scoreData;
    
    return (
        <div 
            className="fixed inset-0 bg-brand-bg/80 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in-fast"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="session-score-title"
        >
            <div 
                className="bg-brand-surface border border-brand-border rounded-xl shadow-2xl w-full max-w-md m-4 p-6 text-center transform transition-all animate-fade-in-slow"
                onClick={(e) => e.stopPropagation()}
            >
                <h2 id="session-score-title" className="text-sm font-semibold uppercase tracking-widest text-brand-text-muted">Session Audit Complete</h2>
                <p className="mt-2 text-4xl font-bold text-brand-primary">{finalScore}</p>
                <p 
                    className="mt-1 mb-6 text-lg font-semibold bg-clip-text text-transparent"
                    style={{ backgroundImage: `linear-gradient(to right, var(--brand-accent-purple), var(--brand-primary))` }}
                >
                    {title}
                </p>

                <div className="grid grid-cols-2 gap-4 my-6">
                    <ScoreComponent label="Efficiency" value={components.efficiency} description="Unique files inspected per minute." />
                    <ScoreComponent label="Focus" value={components.focus.toFixed(2)} description="Ratio of new file discovery vs. revisiting." />
                    <ScoreComponent label="Quality" value={components.quality.toFixed(2)} description="Session integrity, penalized by errors." />
                    <ScoreComponent label="Bonus" value={`${components.bonus}x`} description="Awarded for the ritual completion: generating a ZIP." />
                </div>

                <button
                    onClick={onClose}
                    className="w-full mt-4 px-4 py-2 text-sm font-medium text-white bg-brand-primary rounded-lg hover:bg-brand-primary-hover transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-brand-surface focus:ring-brand-primary"
                >
                    Acknowledge & Close
                </button>
            </div>
        </div>
    );
};