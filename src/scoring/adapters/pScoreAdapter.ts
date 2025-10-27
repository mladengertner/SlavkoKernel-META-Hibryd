// src/scoring/adapters/pScoreAdapter.ts
import { MetricAdapter } from './baseAdapter';
import { SlavkoScoreEvent } from '../types';

// Mock policy service for demonstration. In a real system, this would fetch from a config store.
const policyService = {
  getExpectedTime: (service: string): number => {
    // Default expected time
    const defaultExpected = 500;
    const policies: Record<string, number> = {
      'gemini-pro-analysis': 2500,
      'vercel-deploy': 1500,
    };
    return policies[service] || defaultExpected;
  },
  getThresholdMultiplier: (): number => {
    return 2.0;
  }
};

/**
 * An adapter for scoring performance based on actual vs. expected execution time.
 * This is the P-Score (Performance Score) from the SlavkoScore specification.
 */
export class PScoreAdapter implements MetricAdapter {
  readonly name = 'pScore';

  async compute(event: SlavkoScoreEvent): Promise<number> {
    // The raw value is the latency in milliseconds.
    return event.latencyMs;
  }

  /**
   * Normalizes latency to a [0, 1] score based on expected time for the service.
   * - If T_actual <= T_expected, score is 1.0.
   * - If T_actual >= T_expected * multiplier, score is 0.0.
   * - Linearly scales between these points.
   */
  normalize(rawValue: number, event: SlavkoScoreEvent): number {
    const actual = rawValue;
    const expected = policyService.getExpectedTime(event.service);
    const multiplier = policyService.getThresholdMultiplier();

    if (actual <= expected) {
      return 1.0;
    }

    const ceiling = expected * multiplier;
    if (actual >= ceiling) {
      return 0.0;
    }

    // Denominator is the range between best case (expected) and worst case (ceiling)
    const denominator = ceiling - expected;
    const normalizedScore = 1 - ((actual - expected) / denominator);
    
    return Math.max(0, Math.min(1, normalizedScore));
  }

  getAdvice(rawValue: number): string | null {
    if (rawValue > 1000) {
      return "High latency detected. Check if execution time is within expected limits for its service type.";
    }
    return null;
  }
}
