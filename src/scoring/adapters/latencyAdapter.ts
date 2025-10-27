// src/scoring/adapters/latencyAdapter.ts
import { MetricAdapter } from './baseAdapter';
import { SlavkoScoreEvent } from '../types';

/**
 * An adapter for scoring the performance of a process based on its latency.
 * Lower latency values result in higher scores.
 */
export class LatencyAdapter implements MetricAdapter {
  readonly name = 'latencyScore';

  async compute(event: SlavkoScoreEvent): Promise<number> {
    // The raw value is the latency in milliseconds.
    return event.latencyMs;
  }

  /**
   * Normalizes latency to a [0, 1] score.
   * - Latency <= 200ms -> 1.0 (Excellent)
   * - Latency >= 2000ms -> 0.0 (Poor)
   * - A linear scale is used for values in between.
   */
  normalize(rawValue: number, event: SlavkoScoreEvent): number {
    const p95_good = 200;  // Threshold for an excellent response time
    const p95_bad = 2000; // Threshold for a poor response time

    if (rawValue <= p95_good) {
      return 1.0;
    }
    if (rawValue >= p95_bad) {
      return 0.0;
    }

    // Linear interpolation for values between good and bad thresholds.
    const normalizedScore = 1 - ((rawValue - p95_good) / (p95_bad - p95_good));
    return Math.max(0, Math.min(1, normalizedScore));
  }

  getAdvice(rawValue: number): string | null {
    if (rawValue > 1000) {
      return "High latency detected. Investigate performance optimizations for this process.";
    }
    return null;
  }
}
