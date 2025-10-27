export enum GenerationPhase {
  IDLE = 'IDLE',
  INITIALIZING = 'INITIALIZING',
  GENERATING = 'GENERATING',
  VALIDATING = 'VALIDATING',
  MEASURING = 'MEASURING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR',
}

export interface CLIStep {
  id: string;
  description: string;
  status: 'idle' | 'running' | 'success' | 'error';
  durationMs: number | null;
  startTime: number | null;
  endTime: number | null;
  logs?: string[]; // For detailed logs like Vercel output
}

export interface Snapshot {
  id: string;
  timestamp: number;
  content: string;
  progress: {
    phase: GenerationPhase;
  };
  annotations: string[];
  label?: string;
}

export interface GeneratedFile {
  path: string;
  description: string;
  content: string;
  sizeBytes?: number;
}

export interface OrchestrationState {
  id?: string; // New: Unique ID for the orchestration run
  replayToken?: string; // New: Token for replaying sessions
  currentPhase: GenerationPhase;
  progress: number; // Overall percentage
  snapshots: Snapshot[];
  files: GeneratedFile[];
  cliSteps: CLIStep[]; // New: List of CLI deployment steps
  totalDurationMs: number; // New: Total duration of all CLI steps, explicitly defined
  phaseProgress?: {
    current: number; // Current step index
    total: number; // Total steps
  };
  verdict?: string;
  error?: string;
}