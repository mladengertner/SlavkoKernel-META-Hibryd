import React from 'react';
import { OrchestrationState } from '../types/orchestration';
import { TokenHeatmap } from './TokenHeatmap';
import { FlowGraph } from './FlowGraph';

interface CanvasViewProps {
  orchestration: OrchestrationState | null;
}

export const CanvasView: React.FC<CanvasViewProps> = ({ orchestration }) => {
  if (!orchestration || orchestration.currentPhase === 'IDLE') {
    return (
      <div className="h-full w-full dots-bg flex items-center justify-center p-4">
        <div className="text-center text-text-muted">
          <h2 className="text-2xl font-bold text-text mb-2">Canvas Awaits</h2>
          <p>The visualization canvas is ready.</p>
          <p>Send a message to begin the generation process and see the process unfold.</p>
        </div>
      </div>
    );
  }
  
  const logs = orchestration.cliSteps.flatMap(s => s.logs || [`${s.status}: ${s.description}`]);

  return (
    <div className="h-full w-full dots-bg grid grid-cols-1 md:grid-cols-2 gap-px bg-border">
        <div className="bg-surface p-2 h-full overflow-hidden">
            <TokenHeatmap files={orchestration.files || []} progress={orchestration.progress} />
        </div>
        <div className="bg-surface p-2 h-full overflow-hidden">
            <FlowGraph files={orchestration.files || []} logs={logs} />
        </div>
    </div>
  );
};