// src/services/RunReport.ts (In-memory version)

export interface ReportEntry {
  id: string;
  timestamp: number;
  phase: string;
  message: string;
  meta?: Record<string, unknown>;
}

export class RunReport {
  private entries: ReportEntry[] = [];

  append(entry: Omit<ReportEntry, "id" | "timestamp">) {
    const record: ReportEntry = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      ...entry,
    };
    this.entries.push(record);
    console.log(`[RunReport] Appended: ${record.phase} - ${record.message}`);
    return record;
  }

  all() {
    return [...this.entries];
  }

  clear() {
    this.entries = [];
  }
}

// FIX: Add mock implementations for readRunReport and listRunReports to resolve import errors in Orchestrator.ts.
// In a real system, these would interact with a persistent store.
export const readRunReport = async (jobId: string): Promise<ReportEntry | null> => {
  console.warn(`readRunReport is mocked and will always return null for jobId: ${jobId}`);
  // For this simulation, we always return null so that the 'onlyNew' check in Orchestrator passes.
  return null;
};

export const listRunReports = async (): Promise<ReportEntry[]> => {
  console.warn('listRunReports is mocked and will always return an empty array.');
  return [];
};