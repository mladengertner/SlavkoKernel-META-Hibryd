// src/scoring/types.ts

/**
 * Defines the structure of an event payload to be scored by SlavkoScore.
 * Based on the specification for a production-ready audit system.
 */
export interface SlavkoScoreEvent {
  eventId: string;
  timestamp: string; // ISO8601
  service: string;
  endpoint: string;
  method: string;
  requestSchemaVersion?: string;
  responseSchemaVersion?: string;
  statusCode: number;
  latencyMs: number;
  error?: string | null;
  auth?: {
    principal?: string;
    scopes?: string[];
  };
  observability?: {
    traceId?: string;
    spanCount?: number;
    logPresent?: boolean;
  };
  payloadSummary?: {
    sizeBytes?: number;
    sensitiveFields?: string[];
  };
}

/**
 * Represents a single component of the total SlavkoScore.
 */
export interface ScoreComponent {
  raw: number;
  normalized: number; // [0, 1]
  weight: number;    // [0, 1]
  contribution: number; // (normalized * weight * 100)
  advice?: string;
}

/**
 * Defines the structure of the response from the SlavkoScore API.
 */
export interface SlavkoScoreResult {
  eventId: string;
  scoreTotal: number; // [0, 100]
  components: {
    [key: string]: ScoreComponent;
  };
  createdAt: string; // ISO8601
  tags?: string[];
  advice?: string[];
}

/**
 * Defines the policy for weights used in score aggregation.
 */
export interface SlavkoScorePolicy {
  weights: {
    [key: string]: number;
  };
}
