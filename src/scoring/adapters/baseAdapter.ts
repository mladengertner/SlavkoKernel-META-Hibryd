// src/scoring/adapters/baseAdapter.ts
import { SlavkoScoreEvent } from '../types';

/**
 * Defines the contract for a SlavkoScore Metric Adapter.
 * Each adapter is responsible for calculating a single metric component.
 */
export interface MetricAdapter {
  /**
   * The name of the score component this adapter calculates (e.g., "clarityScore").
   * This should match a key in the SlavkoScorePolicy weights.
   */
  readonly name: string;

  /**
   * Computes the raw value for the metric based on the event payload.
   * @param event The event data to analyze.
   * @returns A promise that resolves to the raw metric value (e.g., latency in ms).
   */
  compute(event: SlavkoScoreEvent): Promise<number>;

  /**
   * Normalizes the raw metric value to a standard scale of [0, 1].
   * @param rawValue The raw value returned by the compute method.
   * @param event The full event payload, allowing for context-aware normalization.
   * @returns A number between 0 and 1, where 1 is the best possible score.
   */
  normalize(rawValue: number, event: SlavkoScoreEvent): number;

  /**
   * Generates human-readable advice based on the raw value.
   * @param rawValue The raw value returned by the compute method.
   * @returns A string with a suggestion for improvement, or null if no advice is needed.
   */
  getAdvice(rawValue: number): string | null;
}
