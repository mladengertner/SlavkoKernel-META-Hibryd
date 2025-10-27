// src/scoring/SlavkoScore.ts
import { MetricAdapter } from './adapters/baseAdapter';
import { ClarityAdapter } from './adapters/clarityAdapter';
import { PScoreAdapter } from './adapters/pScoreAdapter';
import { SlavkoScoreEvent, SlavkoScoreResult, SlavkoScorePolicy, ScoreComponent } from './types';

// Default policy with weights as defined in the specification.
const defaultPolicy: SlavkoScorePolicy = {
  weights: {
    clarityScore: 0.25,
    replayScore: 0.20,
    reliabilityScore: 0.20,
    pScore: 0.10, // Replaced latencyScore with pScore
    securityScore: 0.15,
    observabilityScore: 0.10,
  },
};

/**
 * The core engine for calculating SlavkoScore.
 * It orchestrates metric adapters to produce a final, weighted score.
 */
class SlavkoScoreEngine {
  private adapters: MetricAdapter[];
  private policy: SlavkoScorePolicy;

  constructor(opts: { policy?: SlavkoScorePolicy }) {
    this.policy = opts.policy || defaultPolicy;
    // In a real system, adapters would be loaded dynamically.
    this.adapters = [
      new ClarityAdapter(),
      new PScoreAdapter(),
      // Future adapters (reliability, security, etc.) would be added here.
    ];
  }

  /**
   * Scores a single event based on the loaded metric adapters and policy.
   * @param event The event payload to score.
   * @returns The detailed score result.
   */
  async scoreEvent(event: SlavkoScoreEvent): Promise<SlavkoScoreResult> {
    const componentResults: { [key: string]: ScoreComponent } = {};
    const mainAdvice: string[] = [];

    for (const adapter of this.adapters) {
      const raw = await adapter.compute(event);
      const normalized = adapter.normalize(raw, event);
      const weight = this.policy.weights[adapter.name] || 0;
      const advice = adapter.getAdvice(raw);

      if (advice) {
        mainAdvice.push(advice);
      }

      componentResults[adapter.name] = {
        raw,
        normalized,
        weight,
        contribution: normalized * weight * 100,
        advice: advice,
      };
    }

    const totalScore = Object.values(componentResults).reduce(
      (acc, r) => acc + r.contribution,
      0
    );

    return {
      eventId: event.eventId,
      scoreTotal: parseFloat(totalScore.toFixed(2)),
      components: componentResults,
      advice: mainAdvice,
      createdAt: new Date().toISOString(),
      tags: [`service:${event.service}`, `status:${event.statusCode}`]
    };
  }
}

/**
 * Factory function to create and configure a new SlavkoScoreEngine instance.
 * @param opts Configuration options, including policy and DB/cache connections.
 * @returns A new instance of the SlavkoScoreEngine.
 */
export function createEngine(opts: { policy?: SlavkoScorePolicy, db?: any, cache?: any }) {
  // The 'db' and 'cache' parameters are placeholders for future integration.
  return new SlavkoScoreEngine({ policy: opts.policy });
}
