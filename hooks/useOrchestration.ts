
import { useState, useCallback } from 'react';
import { Message, Role } from '../types';
import { GenerationPhase, CLIStep, OrchestrationState, GeneratedFile } from '../types/orchestration';
import { kernelService, KernelEvent, KernelRequest } from '../services/kernelService';
import { SessionScoreData } from './useFileViewerTelemetry';

const initialOrchestrationState: OrchestrationState = {
  currentPhase: GenerationPhase.IDLE,
  progress: 0,
  snapshots: [],
  files: [],
  cliSteps: [],
  totalDurationMs: 0,
  phaseProgress: { current: 0, total: 5 }, // 5 phases in kernel
};

// This maps a kernel event to a new, updated orchestration state object.
const mapKernelEventToStateUpdate = (
  event: KernelEvent,
  currentState: OrchestrationState
): Partial<OrchestrationState> => {
  const phaseMap: Record<string, GenerationPhase> = {
    'analysis': GenerationPhase.INITIALIZING,
    'scoring': GenerationPhase.GENERATING,
    'ui-generation': GenerationPhase.VALIDATING,
    'deployment': GenerationPhase.MEASURING,
  };

  switch (event.type) {
    case 'phase:start':
      return { 
        currentPhase: phaseMap[event.phase] || currentState.currentPhase,
        phaseProgress: {
          current: Object.keys(phaseMap).indexOf(event.phase) + 1,
          total: Object.keys(phaseMap).length,
        }
      };

    case 'progress':
      return { progress: event.value };
      
    case 'file:generated':
      const newFile: GeneratedFile = {
        path: event.path,
        content: event.content,
        description: `Generated file: ${event.path}`,
      };
      // Avoid duplicates
      if (currentState.files.some(f => f.path === newFile.path)) {
        return { files: currentState.files.map(f => f.path === newFile.path ? newFile : f) };
      }
      return { files: [...currentState.files, newFile] };

    case 'deploy:status':
        const stepId = `deploy_${event.provider}`;
        const existingStepIndex = currentState.cliSteps.findIndex(s => s.id === stepId);
        const newSteps = [...currentState.cliSteps];

        if (existingStepIndex > -1) {
            const existingStep = newSteps[existingStepIndex];
            existingStep.status = event.status === 'success' ? 'success' : event.status === 'failed' ? 'error' : 'running';
            if (event.status !== 'running') {
                existingStep.endTime = Date.now();
                existingStep.durationMs = existingStep.endTime - (existingStep.startTime || existingStep.endTime);
            }
        } else {
            newSteps.push({
                id: stepId,
                description: `Deploy to ${event.provider}`,
                status: 'running',
                durationMs: null,
                startTime: Date.now(),
                endTime: null,
                logs: []
            });
        }
        return { cliSteps: newSteps };

    case 'log':
      // Find the currently running step to append logs to
      const runningStepIndex = currentState.cliSteps.findIndex(s => s.status === 'running');
      if (runningStepIndex > -1) {
          const updatedSteps = [...currentState.cliSteps];
          const runningStep = { ...updatedSteps[runningStepIndex] };
          runningStep.logs = [...(runningStep.logs || []), event.message];
          updatedSteps[runningStepIndex] = runningStep;
          return { cliSteps: updatedSteps };
      }
      return {};
    
    case 'verdict':
        return { verdict: event.verdict };

    case 'done':
      const endTime = Date.now();
      const startTime = currentState.cliSteps[0]?.startTime ?? endTime;
      return { 
        progress: 100, 
        currentPhase: GenerationPhase.COMPLETED,
        totalDurationMs: endTime - startTime,
      };
      
    case 'error':
      return { 
        progress: currentState.progress,
        currentPhase: GenerationPhase.ERROR, 
        error: event.error 
      };

    default:
      return {};
  }
};


export const useOrchestration = (onSessionComplete: (score: SessionScoreData) => void) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  const startNewChat = () => {
    setMessages([]);
    setError(null);
  };

  const handleSend = useCallback(async (prompt: string, modelId: string) => {
    if (isLoading) return;

    setIsLoading(true);
    setError(null);

    const userMessage: Message = { role: Role.USER, content: prompt };
    // Add a clean initial assistant message
    const assistantMessage: Message = { 
      role: Role.ASSISTANT, 
      content: '', 
      orchestration: { ...initialOrchestrationState, currentPhase: GenerationPhase.INITIALIZING }
    };
    setMessages(prev => [...prev, userMessage, assistantMessage]);

    const handleKernelEvent = (event: KernelEvent) => {
      setMessages(prev => {
        const newMessages = [...prev];
        const lastMessage = newMessages[newMessages.length - 1];

        if (lastMessage?.role === Role.ASSISTANT) {
          const currentState = lastMessage.orchestration || initialOrchestrationState;
          const update = mapKernelEventToStateUpdate(event, currentState);
          
          lastMessage.orchestration = { ...currentState, ...update };

          // Update human-readable content based on state
          if (event.type === 'done') {
            lastMessage.content = `Process complete. ${lastMessage.orchestration.files.length} file(s) generated and deployed.`;
          } else if (event.type === 'error') {
            lastMessage.content = `Process failed: ${event.error}`;
            lastMessage.isError = true;
          } else if (event.type === 'phase:start') {
             lastMessage.content = `Phase: ${event.phase}...`;
          }
        }
        return newMessages;
      });

      if (event.type === 'done' || event.type === 'error') {
        setIsLoading(false);
        if (event.type === 'done') {
            // Generate mock score and trigger modal
            const mockScore: SessionScoreData = {
                finalScore: 88.42,
                title: "Kernel Operator",
                components: {
                    efficiency: 14.5,
                    focus: 0.92,
                    quality: 1.0,
                    bonus: 1.2,
                }
            };
            onSessionComplete(mockScore);
        }
      }
    };

    const unsubscribe = kernelService.subscribe(handleKernelEvent);
    
    try {
        const request: KernelRequest = { prompt, kernel: 'hybrid' };
        await kernelService.run(request);
    } catch (err: any) {
        setError(err.message || 'Kernel orchestration failed.');
        setIsLoading(false);
        // Ensure we always unsubscribe
        unsubscribe();
    }
  }, [isLoading, onSessionComplete]);

  return {
    messages,
    isLoading,
    error,
    handleSend,
    startNewChat,
  };
};
