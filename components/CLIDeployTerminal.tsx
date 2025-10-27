
import React, { useMemo } from 'react';
import { Message } from '../types';
import { GenerationPhase, CLIStep } from '../types/orchestration';
import { OverallProgressBar } from './ProgressBar/StreamingProgressBar';

const CliStepIcon: React.FC<{ status: CLIStep['status']; description: string }> = ({ status, description }) => {
  switch (status) {
    case 'success':
      return (
        <svg className="w-5 h-5 text-brand-accent-green" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden>
          <title>{`${description} (Success)`}</title>
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    case 'running':
      return (
        <svg className="animate-spin h-5 w-5 text-brand-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden>
          <title>{`${description} (Running)`}</title>
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      );
    case 'error':
      return (
        <svg className="w-5 h-5 text-brand-danger" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden>
          <title>{`${description} (Error)`}</title>
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    case 'idle':
    default:
      return <span className="w-5 h-5 text-brand-text-muted text-sm font-bold flex items-center justify-center" aria-hidden>○</span>;
  }
};

const VercelLogo: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" aria-hidden>
    <path fillRule="evenodd" clipRule="evenodd" d="M12 2L2 19.96L3.99997 22L12 8.08L20.0001 22L22 19.96L12 2Z" />
  </svg>
);

interface CLIDeployViewProps {
  orchestration?: Message['orchestration'];
  isReplay?: boolean;
}

export const CLIDeployView: React.FC<CLIDeployViewProps> = ({ orchestration, isReplay = false }) => {
  if (!orchestration) return null;

  const { currentPhase, progress = 0, cliSteps = [], totalDurationMs = 0, phaseProgress } = orchestration;

  const overallProgressBarProps = useMemo(() => {
    const phaseMap: Record<GenerationPhase, 'initializing' | 'generating' | 'validating' | 'measuring' | 'complete'> = {
      [GenerationPhase.INITIALIZING]: 'initializing',
      [GenerationPhase.GENERATING]: 'generating',
      [GenerationPhase.VALIDATING]: 'validating',
      [GenerationPhase.MEASURING]: 'measuring',
      [GenerationPhase.COMPLETED]: 'complete',
      [GenerationPhase.IDLE]: 'initializing',
      [GenerationPhase.ERROR]: 'complete',
    };
    return {
      current: phaseProgress?.current ?? 0,
      total: phaseProgress?.total ?? 1,
      percentage: progress,
      phase: phaseMap[currentPhase] ?? 'initializing',
      totalDurationMs,
    };
  }, [currentPhase, progress, phaseProgress, totalDurationMs]);

  // Cache deploy step and derived progress values
  const deployStep = useMemo(() => cliSteps.find(s => s.id === 'deploy_Vercel'), [cliSteps]);
  const hasDeployOutput = Boolean(deployStep && ['running', 'success', 'error'].includes(deployStep.status));
  const isDeployRunning = deployStep?.status === 'running';

  const deployProgress = useMemo(() => {
    // This logic maps the overall orchestration progress to a 0-100% scale for the Vercel deployment bar.
    // The bar's progress is tied to the 'MEASURING' phase.
    const DEPLOY_PHASE = GenerationPhase.MEASURING;
    const DEPLOY_PHASE_START_PROGRESS = 70;
    const DEPLOY_PHASE_END_PROGRESS = 95;

    // A logical sequence of phases used to determine if the current phase is before or after deployment.
    const logicalPhaseOrder: GenerationPhase[] = [
        GenerationPhase.IDLE,
        GenerationPhase.INITIALIZING,
        GenerationPhase.GENERATING,
        GenerationPhase.VALIDATING,
        GenerationPhase.MEASURING,
        GenerationPhase.COMPLETED,
    ];

    const currentPhaseIndex = logicalPhaseOrder.indexOf(currentPhase);
    const deployPhaseIndex = logicalPhaseOrder.indexOf(DEPLOY_PHASE);

    /**
     * Calculates the deployment progress percentage based on the overall progress,
     * interpolating it from the deploy phase's range [70-95] to a [0-100] scale.
     */
    const getInterpolatedProgress = (currentOverallProgress: number): number => {
      const phaseDuration = DEPLOY_PHASE_END_PROGRESS - DEPLOY_PHASE_START_PROGRESS;
      if (phaseDuration <= 0) return 100;

      const progressIntoPhase = currentOverallProgress - DEPLOY_PHASE_START_PROGRESS;
      const percentage = (progressIntoPhase / phaseDuration) * 100;
      
      // Clamp the value to ensure it's always within the 0-100 range.
      return Math.max(0, Math.min(100, Math.round(percentage)));
    };

    // Handle terminal states first for clarity.
    if (currentPhase === GenerationPhase.COMPLETED) {
      return 100;
    }
    
    if (currentPhase === GenerationPhase.ERROR) {
      // If an error occurred, reflect the deployment progress at the time of failure.
      if (progress >= DEPLOY_PHASE_END_PROGRESS) return 100; // Failed after deployment finished.
      if (progress > DEPLOY_PHASE_START_PROGRESS) return getInterpolatedProgress(progress); // Failed during deployment.
      return 0; // Failed before deployment started.
    }

    // Handle states based on their logical order.
    if (currentPhaseIndex > -1 && currentPhaseIndex > deployPhaseIndex) {
        return 100; // Phase is after deployment.
    }

    if (currentPhaseIndex > -1 && currentPhaseIndex < deployPhaseIndex) {
        return 0; // Phase is before deployment.
    }

    if (currentPhase === DEPLOY_PHASE) {
        return getInterpolatedProgress(progress); // Actively deploying.
    }

    // Default for any other state (like IDLE).
    return 0;
  }, [currentPhase, progress]);


  return (
    <div className="p-4 space-y-4 max-w-4xl mx-auto w-full">
      {!isReplay && (
        <OverallProgressBar progress={overallProgressBarProps} />
      )}

      <div className="bg-brand-surface p-4 rounded-lg border border-brand-border">
        <h3 className="text-brand-text font-semibold text-lg mb-4 flex items-center gap-2">
          <span className="text-brand-accent-green" aria-hidden>✔</span>
          <span>feat: Complete 'one CLI deploy' CI/CD workflow</span>
        </h3>

        <ul className="space-y-2" aria-live="polite">
          {cliSteps.map((step) => (
            <li key={step.id}>
              <div
                className={`w-full flex items-center text-left py-1 text-sm rounded-md ${step.status === 'error' ? 'text-brand-danger' : 'text-brand-text'}`}
              >
                <CliStepIcon status={step.status} description={step.description} />
                <span className="ml-2 flex-grow">
                  {step.description}
                  {step.status === 'running' && <span className="ml-2 animate-pulse-fast text-brand-text-muted" aria-hidden>...</span>}
                </span>
                {typeof step.durationMs === 'number' && step.durationMs >= 0 && (
                  <span className="text-brand-text-muted text-xs tabular-nums" aria-label={`Duration ${Math.round(step.durationMs / 1000)} seconds`}>
                    <span className="mr-1" aria-hidden>◎</span>{(step.durationMs / 1000).toFixed(0)}s
                  </span>
                )}
              </div>

              {step.logs && step.logs.length > 0 && (
                <div id={`cli-log-${step.id}`} className="mt-2 ml-7 p-3 bg-brand-bg rounded-md font-mono text-xs text-brand-text-muted" role="status" aria-live="polite">
                  {step.logs.map((log, logIndex) => (
                    <p key={logIndex} className={`py-0.5 ${step.status === 'error' ? 'text-brand-danger' : ''}`}>{log}</p>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>

        {hasDeployOutput && (
          <div className="mt-6 p-4 bg-brand-bg rounded-md font-mono text-xs text-brand-text-muted">
            <div className="flex items-center mb-2">
              <VercelLogo className="w-5 h-5 text-white mr-2" />
              <span className="text-brand-text">Vercel CLI 32.5.0</span>
              <button
                type="button"
                aria-label="Close deployment log"
                className="ml-auto w-6 h-6 text-brand-text-muted hover:text-white"
                onClick={() => { /* implement collapse if desired */ }}
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                  <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {deployStep?.logs?.map((log, i) => (
              <p key={i} className={`py-0.5 ${currentPhase === GenerationPhase.ERROR ? 'text-brand-danger' : ''}`}>{log}</p>
            ))}

            {isDeployRunning && (
              <>
                <p className="py-0.5">Deploying to https://slavke-vercel-rel.vercel.app</p>
                <div className="h-1.5 w-full bg-brand-border rounded-full my-2" aria-hidden>
                  <div
                    data-testid="vercel-deploy-progress"
                    className="h-full bg-brand-primary rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${deployProgress}%` }}
                  />
                </div>
              </>
            )}

            {currentPhase === GenerationPhase.COMPLETED && deployStep?.status === 'success' && (
              <p className="py-0.5 text-brand-accent-green">Deployment complete!</p>
            )}
            {currentPhase === GenerationPhase.ERROR && deployStep?.status === 'error' && (
              <p className="py-0.5 text-brand-danger">Deployment failed!</p>
            )}
          </div>
        )}

        {(currentPhase === GenerationPhase.COMPLETED || currentPhase === GenerationPhase.ERROR) && (
          <div className="mt-6 flex justify-between items-center text-brand-text font-bold text-sm">
            <span>Total: Ton: Setup Node.js</span>
            <span className="text-brand-text-muted tabular-nums" aria-label={`Total duration ${Math.round((totalDurationMs ?? 0) / 1000)} seconds`}>
              <span className="mr-1" aria-hidden>◎</span>{(totalDurationMs && totalDurationMs > 0 ? (totalDurationMs / 1000) : 0).toFixed(0)}s
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
