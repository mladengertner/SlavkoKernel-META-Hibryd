import { OrchestrationState } from './types/orchestration'; // Import OrchestrationState for the new property

export enum Role {
  USER = 'user',
  ASSISTANT = 'assistant',
}

export interface Message {
  role: Role;
  content: string;
  isError?: boolean;
  // Add orchestration state for tracking AI generation progress, CLI steps, and generated files
  orchestration?: OrchestrationState;
}

// --- Auth Types ---
export type Scope =
  | "chat:read"
  | "chat:write"
  | "admin:read"
  | "admin:write"
  | "admin:metrics"
  | "model:push";

export type Provider = "google" | "github" | "guest";

export interface User {
  id: string;
  name: string;
  email?: string;
  avatarUrl?: string;
  provider: Provider;
  scopes: Scope[];
}

export interface AuthState {
  isAuthenticated: boolean;
  user?: User;
  token?: string;
}

export interface AuthContextValue extends AuthState {
  scopes: Scope[];
  login: (provider: Provider) => Promise<void>;
  logout: () => void;
  hasScope: (...required: Scope[]) => boolean;
}