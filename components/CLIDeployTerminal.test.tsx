import React from 'react';
import { render, screen, cleanup } from '@testing-library/react';
import { CLIDeployView } from './CLIDeployTerminal';
import { GenerationPhase, OrchestrationState } from '../types/orchestration';
import '@testing-library/jest-dom';

import { describe, it, afterEach, expect } from '@jest/globals';

// Mocking subcomponents is an option for complex UIs, but for now, we'll test them via integration.

describe('CLIDeployView', () => {
  afterEach(cleanup);

  it('renders null if orchestration prop is not provided', () => {
    const { container } = render(<CLIDeployView />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders correctly with basic orchestration data in initial phase', () => {
    const orchestrationData: OrchestrationState = {
      currentPhase: GenerationPhase.INITIALIZING,
      progress: 10,
      cliSteps: [],
      totalDurationMs: 0,
      phaseProgress: { current: 1, total: 4 },
      files: [],
      snapshots: [],
    };

    render(<CLIDeployView orchestration={orchestrationData} />);

    expect(screen.getByText(/feat: Complete 'one CLI deploy' CI\/CD workflow/i)).toBeInTheDocument();
    expect(screen.queryByText(/Total:/i)).not.toBeInTheDocument();
  });

  it('displays OverallProgressBar when not in replay mode', () => {
    const orchestrationData: OrchestrationState = {
      currentPhase: GenerationPhase.INITIALIZING,
      progress: 20,
      cliSteps: [],
      totalDurationMs: 0,
      phaseProgress: { current: 1, total: 4 },
      files: [],
      snapshots: [],
    };

    render(<CLIDeployView orchestration={orchestrationData} isReplay={false} />);
    expect(screen.getByText(/Initializing/i)).toBeInTheDocument();
    expect(screen.getByText(/20.0%/i)).toBeInTheDocument();
  });

  it('does not display OverallProgressBar when in replay mode', () => {
    const orchestrationData: OrchestrationState = {
      currentPhase: GenerationPhase.INITIALIZING,
      progress: 20,
      cliSteps: [],
      totalDurationMs: 0,
      phaseProgress: { current: 1, total: 4 },
      files: [],
      snapshots: [],
    };

    render(<CLIDeployView orchestration={orchestrationData} isReplay={true} />);
    expect(screen.queryByText(/Initializing/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/20.0%/i)).not.toBeInTheDocument();
  });

  it('renders cliSteps with different statuses and durations', () => {
    const orchestrationData: OrchestrationState = {
      currentPhase: GenerationPhase.GENERATING,
      progress: 50,
      cliSteps: [
        { id: 'step1', description: 'Initializing build', status: 'success', durationMs: 1500, logs: ['Log 1', 'Log 2'], startTime: null, endTime: null },
        { id: 'step2', description: 'Running tests', status: 'running', durationMs: null, logs: [], startTime: null, endTime: null },
        { id: 'step3', description: 'Deploying application', status: 'idle', durationMs: null, logs: [], startTime: null, endTime: null },
      ],
      totalDurationMs: 2000,
      phaseProgress: { current: 2, total: 4 },
      files: [],
      snapshots: [],
    };

    render(<CLIDeployView orchestration={orchestrationData} />);

    expect(screen.getByText('Initializing build')).toBeInTheDocument();
    expect(screen.getByLabelText('Duration 2 seconds')).toBeInTheDocument();
    expect(screen.getByText('Running tests')).toBeInTheDocument();
    expect(screen.getByText('...')).toBeInTheDocument();
    expect(screen.getByText('Deploying application')).toBeInTheDocument();
    expect(screen.getByText('Log 1')).toBeInTheDocument();
    expect(screen.getByText('Log 2')).toBeInTheDocument();
    expect(screen.getByTitle('Initializing build (Success)')).toBeInTheDocument();
    expect(screen.getByTitle('Running tests (Running)')).toBeInTheDocument();
  });

  it('renders error status for a cliStep', () => {
    const orchestrationData: OrchestrationState = {
      currentPhase: GenerationPhase.ERROR,
      progress: 70,
      cliSteps: [
        { id: 'step1', description: 'Failing build', status: 'error', durationMs: 3000, logs: ['Error log 1'], startTime: null, endTime: null },
      ],
      totalDurationMs: 3000,
      phaseProgress: { current: 3, total: 4 },
      files: [],
      snapshots: [],
    };

    render(<CLIDeployView orchestration={orchestrationData} />);

    const errorStep = screen.getByText('Failing build');
    expect(errorStep).toBeInTheDocument();
    expect(errorStep.closest('div')).toHaveClass('text-brand-danger');
    expect(screen.getByText('Error log 1')).toHaveClass('text-brand-danger');
    expect(screen.getByTitle('Failing build (Error)')).toBeInTheDocument();
  });

  it('renders Vercel CLI section when deploy_Vercel is running', () => {
    const orchestrationData: OrchestrationState = {
      currentPhase: GenerationPhase.MEASURING,
      progress: 75,
      cliSteps: [
        { id: 'deploy_Vercel', description: 'Deploy to Vercel', status: 'running', durationMs: null, logs: ['Vercel log 1'], startTime: null, endTime: null },
      ],
      totalDurationMs: 1000,
      phaseProgress: { current: 3, total: 4 },
      files: [],
      snapshots: [],
    };

    render(<CLIDeployView orchestration={orchestrationData} />);

    expect(screen.getByText('Vercel CLI 32.5.0')).toBeInTheDocument();
    expect(screen.getByText('Vercel log 1')).toBeInTheDocument();
    expect(screen.getByText(/Deploying to https:\/\/slavke-vercel-rel\.vercel\.app/i)).toBeInTheDocument();
    const progressBar = screen.getByTestId('vercel-deploy-progress');
    expect(progressBar).toBeInTheDocument();
  });
  
  it('calculates Vercel deploy progress bar width correctly at different points in the MEASURING phase', () => {
    const baseOrchestration: OrchestrationState = {
      currentPhase: GenerationPhase.MEASURING,
      progress: 70, // Start
      cliSteps: [{ id: 'deploy_Vercel', description: 'Deploy to Vercel', status: 'running', durationMs: null, logs: [], startTime: null, endTime: null }],
      totalDurationMs: 0,
      files: [],
      snapshots: [],
    };

    const { rerender } = render(<CLIDeployView orchestration={baseOrchestration} />);
    let progressBar = screen.getByTestId('vercel-deploy-progress');
    expect(progressBar).toHaveStyle('width: 0%');

    // Middle
    rerender(<CLIDeployView orchestration={{ ...baseOrchestration, progress: 82.5 }} />);
    progressBar = screen.getByTestId('vercel-deploy-progress');
    expect(progressBar).toHaveStyle('width: 50%');

    // End
    rerender(<CLIDeployView orchestration={{ ...baseOrchestration, progress: 95 }} />);
    progressBar = screen.getByTestId('vercel-deploy-progress');
    expect(progressBar).toHaveStyle('width: 100%');
    
    // Past end
    rerender(<CLIDeployView orchestration={{ ...baseOrchestration, progress: 98 }} />);
    progressBar = screen.getByTestId('vercel-deploy-progress');
    expect(progressBar).toHaveStyle('width: 100%');
  });

  it('renders "Deployment complete!" when deploy_Vercel is successful and phase is COMPLETED', () => {
    const orchestrationData: OrchestrationState = {
      currentPhase: GenerationPhase.COMPLETED,
      progress: 100,
      cliSteps: [
        { id: 'deploy_Vercel', description: 'Deploy to Vercel', status: 'success', durationMs: 2000, logs: [], startTime: null, endTime: null },
      ],
      totalDurationMs: 2000,
      phaseProgress: { current: 4, total: 4 },
      files: [],
      snapshots: [],
    };

    render(<CLIDeployView orchestration={orchestrationData} />);
    expect(screen.getByText('Deployment complete!')).toBeInTheDocument();
  });

  it('renders "Deployment failed!" when deploy_Vercel is error and phase is ERROR', () => {
    const orchestrationData: OrchestrationState = {
      currentPhase: GenerationPhase.ERROR,
      progress: 90,
      cliSteps: [
        { id: 'deploy_Vercel', description: 'Deploy to Vercel', status: 'error', durationMs: 2500, logs: [], startTime: null, endTime: null },
      ],
      totalDurationMs: 2500,
      phaseProgress: { current: 3, total: 4 },
      files: [],
      snapshots: [],
    };

    render(<CLIDeployView orchestration={orchestrationData} />);
    expect(screen.getByText('Deployment failed!')).toBeInTheDocument();
  });

  it('displays total duration when phase is COMPLETED', () => {
    const orchestrationData: OrchestrationState = {
      currentPhase: GenerationPhase.COMPLETED,
      progress: 100,
      cliSteps: [],
      totalDurationMs: 5500,
      phaseProgress: { current: 4, total: 4 },
      files: [],
      snapshots: [],
    };

    render(<CLIDeployView orchestration={orchestrationData} />);
    expect(screen.getByText('Total: Ton: Setup Node.js')).toBeInTheDocument();
    expect(screen.getByLabelText('Total duration 6 seconds')).toBeInTheDocument();
  });

  it('displays total duration when phase is ERROR', () => {
    const orchestrationData: OrchestrationState = {
      currentPhase: GenerationPhase.ERROR,
      progress: 80,
      cliSteps: [],
      totalDurationMs: 7800,
      phaseProgress: { current: 3, total: 4 },
      files: [],
      snapshots: [],
    };

    render(<CLIDeployView orchestration={orchestrationData} />);
    expect(screen.getByText('Total: Ton: Setup Node.js')).toBeInTheDocument();
    expect(screen.getByLabelText('Total duration 8 seconds')).toBeInTheDocument();
  });

  it('handles empty cliSteps array gracefully', () => {
    const orchestrationData: OrchestrationState = {
      currentPhase: GenerationPhase.GENERATING,
      progress: 30,
      cliSteps: [],
      totalDurationMs: 0,
      phaseProgress: { current: 1, total: 4 },
      files: [],
      snapshots: [],
    };

    render(<CLIDeployView orchestration={orchestrationData} />);
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
  });

  it('ensures aria-live is set for status updates', () => {
    const orchestrationData: OrchestrationState = {
      currentPhase: GenerationPhase.GENERATING,
      progress: 30,
      cliSteps: [
        { id: 'step1', description: 'Initializing build', status: 'running', durationMs: null, logs: [], startTime: null, endTime: null },
      ],
      totalDurationMs: 500,
      phaseProgress: { current: 1, total: 4 },
      files: [],
      snapshots: [],
    };

    render(<CLIDeployView orchestration={orchestrationData} />);
    const list = screen.getByRole('list');
    expect(list).toHaveAttribute('aria-live', 'polite');
  });

  it('ensures log section has role="status" and aria-live="polite"', () => {
    const orchestrationData: OrchestrationState = {
      currentPhase: GenerationPhase.GENERATING,
      progress: 30,
      cliSteps: [
        { id: 'step1', description: 'Initializing build', status: 'running', durationMs: null, logs: ['A log message'], startTime: null, endTime: null },
      ],
      totalDurationMs: 500,
      phaseProgress: { current: 1, total: 4 },
      files: [],
      snapshots: [],
    };

    render(<CLIDeployView orchestration={orchestrationData} />);
    const logSection = screen.getByText('A log message').closest('div');
    expect(logSection).toHaveAttribute('role', 'status');
    expect(logSection).toHaveAttribute('aria-live', 'polite');
  });
});
