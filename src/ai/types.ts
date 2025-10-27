// src/ai/types.ts

export interface AIAnalysisRequest {
  prompt: string;
  context?: {
    projectType?: string;
    targetAudience?: string;
    constraints?: string[];
  };
  options?: {
    temperature?: number;
    maxTokens?: number;
    stream?: boolean;
  };
}

export interface AIAnalysisResult {
  provider: string;
  model: string;
  timestamp: string;
  
  // Core analysis
  summary: string;
  technicalStack: {
    frontend: string[];
    backend:string[];
    database: string[];
    infrastructure: string[];
  };
  
  // Architecture
  architecture: {
    pattern: string; // "microservices" | "monolith" | "serverless"
    components: Array<{
      name: string;
      type: string;
      dependencies: string[];
    }>;
  };
  
  // Features
  features: Array<{
    name: string;
    priority: "critical" | "high" | "medium" | "low";
    complexity: number; // 1-10
    estimatedHours: number;
  }>;
  
  // Quality metrics
  metrics: {
    innovation: number;      // 0-1
    feasibility: number;     // 0-1
    scalability: number;     // 0-1
    security: number;        // 0-1
    performance: number;     // 0-1
    maintainability: number; // 0-1
  };
  
  // Risks & recommendations
  risks: Array<{
    category: string;
    severity: "critical" | "high" | "medium" | "low";
    description: string;
    mitigation: string;
  }>;
  
  recommendations: string[];
  
  // Raw response
  raw?: any;
}

export interface AIProviderConfig {
  apiKey: string;
  model?: string;
  endpoint?: string;
  timeout?: number;
  retries?: number;
}

export type AIProviderType = 
  | "claude"
  | "gpt5"
  | "mistral"
  | "deepseek"
  | "gemini"
  | "slavkokernel";