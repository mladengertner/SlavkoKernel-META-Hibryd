
import React, { useEffect, useState } from 'react';
import { Message, Role } from '../types';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { GenerationPhase } from '../types/orchestration';
import { SessionScoreData } from '../hooks/useFileViewerTelemetry';
import { AIStatusBanner } from './FocusModeToggle';
import { CanvasView } from './CanvasView';

const PHASES: GenerationPhase[] = [
  GenerationPhase.INITIALIZING,
  GenerationPhase.GENERATING,
  GenerationPhase.VALIDATING,
  GenerationPhase.MEASURING,
  GenerationPhase.COMPLETED,
  GenerationPhase.ERROR,
  GenerationPhase.IDLE,
];

// Phases to visualize in the stepper
const VISUALIZATION_PHASES = [
    GenerationPhase.INITIALIZING,
    GenerationPhase.GENERATING,
    GenerationPhase.VALIDATING,
    GenerationPhase.MEASURING,
];

interface ChatDeployTerminalProps {
  messages: Message[];
  input: string;
  setInput: (value: string) => void;
  isLoading: boolean;
  onSend: (message: string) => void;
  error: string | null;
  onWelcomePrompt: (prompt: string) => void;
  startNewChat: () => void;
  onDeployPhaseChange: (phaseIndex: number, phase: GenerationPhase) => void;
}

export const ChatDeployTerminal: React.FC<ChatDeployTerminalProps> = ({
  messages,
  input,
  setInput,
  isLoading,
  onSend,
  error,
  onWelcomePrompt,
  onDeployPhaseChange,
}) => {
  const [activeTab, setActiveTab] = useState<'canvas' | 'history'>('canvas');

  const lastAssistantMessage = messages.length > 0 ? messages[messages.length - 1] : null;
  const orchestrationState = (lastAssistantMessage?.role === Role.ASSISTANT && lastAssistantMessage.orchestration) ? lastAssistantMessage.orchestration : null;
  const currentPhase = orchestrationState ? orchestrationState.currentPhase : GenerationPhase.IDLE;
  const phaseIndex = PHASES.indexOf(currentPhase);
  
  useEffect(() => {
    if (orchestrationState) {
      const currentPhase = orchestrationState.currentPhase;
      const phaseIndex = PHASES.indexOf(currentPhase);
      onDeployPhaseChange(phaseIndex, currentPhase);
    } else {
      onDeployPhaseChange(-1, GenerationPhase.IDLE);
    }
  }, [orchestrationState, onDeployPhaseChange]);
  
  // Switch to history tab when a new message appears and generation starts
  useEffect(() => {
    if (messages.length > 0 && activeTab === 'canvas' && !isLoading) {
      // stay on canvas if they're there before sending
    } else if (messages.length > 0) {
      setActiveTab('history');
    }
  }, [messages.length, isLoading]);

  // [Audit Hook] Log tab switches
  useEffect(() => {
    console.log(`[Audit] Active tab switched to: ${activeTab}`);
  }, [activeTab]);

  const getDeployButtonText = () => {
    if (!isLoading) return '▷ Start Deployment';
    if (currentPhase && currentPhase !== GenerationPhase.IDLE && currentPhase !== GenerationPhase.COMPLETED) {
        const phaseLabel = currentPhase.charAt(0).toUpperCase() + currentPhase.slice(1).toLowerCase();
        return `⏳ ${phaseLabel}...`;
    }
    return '⏳ Deploying...';
  };

  return (
    <div className="h-full flex flex-col gap-4">
      <AIStatusBanner 
        phase={currentPhase}
        isLoading={isLoading}
        verdict={orchestrationState?.verdict}
        error={orchestrationState?.error}
      />

      {/* Error Banner Integration */}
      {error && !orchestrationState?.error && ( // Show top-level error only if not part of orchestration
        <div className="p-3 bg-danger/20 text-danger border border-danger/50 rounded-lg text-sm glow-border" role="alert">
          <strong>System Error:</strong> {error}
        </div>
      )}

      {/* Phase Progress Indicator */}
      {messages.length > 0 && (
         <div className="flex gap-4 p-2 items-start">
            {VISUALIZATION_PHASES.map((phase) => {
                const vizPhaseIndex = PHASES.indexOf(phase);
                const isActive = phaseIndex >= vizPhaseIndex;
                const isCurrent = phaseIndex === vizPhaseIndex;
                const phaseLabel = phase.charAt(0) + phase.slice(1).toLowerCase();

                return (
                    <div key={phase} className="flex-1 flex flex-col gap-1 items-center text-center">
                        <div className={`w-full h-1.5 rounded-full transition-colors duration-500 ${isActive ? 'bg-primary' : 'bg-border'}`} />
                        <span className={`text-xs mt-1 transition-colors ${isCurrent ? 'text-text font-semibold' : 'text-text-muted'}`}>{phaseLabel}</span>
                    </div>
                );
            })}
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6" role="tablist" aria-label="View selection">
            <button role="tab" aria-selected={activeTab === 'canvas'} onClick={() => setActiveTab('canvas')} className={`p-2 transition-colors ${activeTab === 'canvas' ? 'tab-active' : 'tab-inactive'}`}>Canvas</button>
            <button role="tab" aria-selected={activeTab === 'history'} onClick={() => setActiveTab('history')} className={`p-2 transition-colors ${activeTab === 'history' ? 'tab-active' : 'tab-inactive'}`}>History</button>
        </div>
        
        {/* Ceremonial Deploy Button */}
        <button 
            onClick={() => onSend(input)}
            disabled={isLoading || !input.trim()}
            className="px-4 py-2 text-sm font-semibold bg-transparent border rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:border-border disabled:text-text-muted disabled:hover:bg-transparent disabled:hover:text-text-muted border-primary text-primary hover:bg-primary hover:text-white hover:animate-pulse-scale"
        >
            {getDeployButtonText()}
        </button>
      </div>

      <div className="flex-grow flex flex-col gap-4 lg:gap-6 overflow-hidden">
        <div className="flex-grow bg-surface backdrop-blur-sm rounded-lg glow-border overflow-hidden flex flex-col" role="tabpanel">
          {activeTab === 'canvas' && <CanvasView orchestration={orchestrationState} />}
          {activeTab === 'history' && (
            messages.length > 0 ? (
              <MessageList messages={messages} isLoading={isLoading} />
            ) : (
              <div className="flex-grow flex items-center justify-center text-text-muted p-4">
                <p className="text-center">No history yet. Send a message to begin the process.</p>
              </div>
            )
          )}
        </div>
        <div className="flex-shrink-0 p-4 bg-surface backdrop-blur-sm rounded-lg glow-border">
          <MessageInput
            input={input}
            setInput={setInput}
            isLoading={isLoading}
            onSend={onSend}
          />
        </div>
      </div>
    </div>
  );
};
