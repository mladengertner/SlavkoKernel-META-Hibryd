// src/services/Orchestrator.ts
import PQueue from "p-queue";
import crypto from "crypto";
import { Logger } from "../core/Logger.js";
import { MetaHybridKernel } from "../core/MetaHybridKernel.js";
import { readRunReport, listRunReports } from "./RunReport.js";

export type JobStatus = "queued" | "running" | "done" | "failed" | "skipped";

export interface OrchestratorJob {
  id: string;
  prompt: string;
  dev?: boolean;
  onlyNew?: boolean;
  status: JobStatus;
  result?: any;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
}

export class Orchestrator {
  private queue: PQueue;
  private jobs = new Map<string, OrchestratorJob>();
  private kernel: MetaHybridKernel;

  constructor(kernel: MetaHybridKernel, concurrency = 2) {
    this.kernel = kernel;
    this.queue = new PQueue({ concurrency });
    
    Logger.info(`⚙️ Orchestrator initialized (concurrency: ${concurrency})`);
  }

  /**
   * Enqueue a new job
   */
  async enqueue(
    prompt: string,
    opts: { dev?: boolean; onlyNew?: boolean } = {}
  ): Promise<OrchestratorJob> {
    const id = crypto.randomUUID();
    const job: OrchestratorJob = {
      id,
      prompt,
      dev: opts.dev,
      onlyNew: opts.onlyNew,
      status: "queued",
      createdAt: new Date().toISOString(),
    };

    this.jobs.set(id, job);
    Logger.info(`📥 Job enqueued: ${id}`);

    // Start async execution
    this.queue.add(() => this.run(job));

    return job;
  }

  /**
   * Execute a job
   */
  private async run(job: OrchestratorJob): Promise<void> {
    job.startedAt = new Date().toISOString();
    job.status = "running";
    this.jobs.set(job.id, job); // Update job status in map

    Logger.info(`▶️ Job started: ${job.id}`);

    try {
      // Check if job was already run and `onlyNew` is true
      if (job.onlyNew) {
        const existingReport = await readRunReport(job.id); // This might be by prompt hash later
        if (existingReport) {
          job.status = "skipped";
          job.result = existingReport;
          Logger.info(`⏩ Job skipped (already exists): ${job.id}`);
          return;
        }
      }

      const result = await this.kernel.execute({ prompt: job.prompt }, job.dev);
      job.result = result;
      job.status = "done";
      Logger.info(`✅ Job completed: ${job.id}`);
    } catch (error: any) {
      job.status = "failed";
      job.result = { error: error.message || "Unknown error" };
      Logger.error(`❌ Job failed: ${job.id}`, error);
    } finally {
      job.completedAt = new Date().toISOString();
      this.jobs.set(job.id, job); // Final update in map
    }
  }
}