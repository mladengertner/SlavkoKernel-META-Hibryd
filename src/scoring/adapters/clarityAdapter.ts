// src/scoring/adapters/clarityAdapter.ts
import { MetricAdapter } from './baseAdapter';
import { SlavkoScoreEvent } from '../types';

/**
 * An adapter for scoring the semantic clarity of a process.
 * It rewards processes that have defined request and response schemas.
 */
export class ClarityAdapter implements MetricAdapter {
  readonly name = 'clarityScore';

  async compute(event: SlavkoScoreEvent): Promise<number> {
    const hasRequestSchema = !!event.requestSchemaVersion;
    const hasResponseSchema = !!event.responseSchemaVersion;

    let score = 0;
    if (hasRequestSchema) score += 0.5;
    if (hasResponseSchema) score += 0.5;

    // This returns the raw score, which is already conveniently in the [0, 1] range.
    return score;
  }

  normalize(rawValue: number, event: SlavkoScoreEvent): number {
    // The raw value is already normalized, so we just return it, ensuring it's clamped.
    return Math.max(0, Math.min(1, rawValue));
  }
  
  getAdvice(rawValue: number): string | null {
    if (rawValue < 1.0 && rawValue >= 0.5) {
      return "Improve clarity by documenting both request and response schemas.";
    }
    if (rawValue < 0.5) {
      return "Critical: Define request and response schemas to improve process clarity.";
    }
    return null;
  }
}
