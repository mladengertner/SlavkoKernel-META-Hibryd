// src/ai/providers/BaseProvider.ts
import { Logger } from "../core/Logger.js";
import type { 
  AIAnalysisRequest, 
  AIAnalysisResult, 
  AIProviderConfig 
} from "../types.ts";

export abstract class BaseAIProvider {
  protected config: AIProviderConfig;
  protected providerName: string;
  protected modelName: string;

  constructor(
    providerName: string,
    modelName: string,
    config: AIProviderConfig
  ) {
    this.providerName = providerName;
    this.modelName = modelName;
    this.config = config;
  }

  /**
   * Main analysis method - must be implemented by each provider
   */
  abstract analyze(request: AIAnalysisRequest): Promise<AIAnalysisResult>;

  /**
   * Health check
   */
  abstract healthCheck(): Promise<boolean>;

  /**
   * Estimate cost for a request
   */
  abstract estimateCost(request: AIAnalysisRequest): number;

  /**
   * Common error handler
   */
  protected handleError(error: any, context: string): never {
    Logger.error(`${this.providerName} error in ${context}:`, error);
    throw new Error(
      `${this.providerName} failed: ${error.message || "Unknown error"}`
    );
  }

  /**
   * Common retry logic
   */
  protected async retry<T>(
    fn: () => Promise<T>,
    maxRetries = 3,
    delay = 1000
  ): Promise<T> {
    let lastError: any;
    
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error;
        Logger.warn(`Retry ${i + 1}/${maxRetries} for ${this.providerName}`);
        
        if (i < maxRetries - 1) {
          await new Promise(resolve => setTimeout(resolve, delay * (i + 1)));
        }
      }
    }
    
    throw lastError;
  }

  /**
   * Parse structured output from AI response
   */
  protected parseStructuredOutput(text: string): any {
    // Try to extract JSON from markdown code blocks
    const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[1]);
      } catch {}
    }
    
    // Try direct JSON parse
    try {
      return JSON.parse(text);
    } catch {}
    
    return null;
  }
}