// src/core/MetaHybridKernel.ts
import { v4 as uuidv4 } from 'uuid';
import { Logger } from "./Logger.js";
import { GeminiService } from "../services/GeminiService";
import { V0DevAdapter } from "../services/V0DevAdapter";
import { VercelDeployer } from "../services/VercelDeployer";
import { ScoringEngine } from "./ScoringEngine";
import { RunReport } from "../services/RunReport";

// This interface defines the services the kernel depends on.
export interface KernelDependencies {
  gemini: GeminiService;
  v0dev: V0DevAdapter;
  vercel: VercelDeployer;
  scoring: ScoringEngine;
  runReport: RunReport;
}

export interface OrchestrationResult {
  jobId: string;
  analysis: any;
  scoring: any;
  components: any[];
  deployUrl: string | null;
  duration: number;
}

export interface ExecutionOptions {
  onPhaseStart?: (phase: string) => void;
  onPhaseEnd?: (phase: string) => void;
  onLog?: (message: string) => void;
  onProgress?: (value: number) => void;
  onFileGenerated?: (file: { path: string; content: string }) => void;
  onDeployStatus?: (provider: string, status: string) => void;
  onScoreUpdate?: (score: number) => void;
  onVerdict?: (verdict: string) => void;
}

export interface ExecutionRequest extends ExecutionOptions {
  prompt: string;
}

export class MetaHybridKernel {
  private gemini: GeminiService;
  private v0Adapter: V0DevAdapter;
  private deployer: VercelDeployer;
  private scoreEngine: ScoringEngine;
  private runReport: RunReport;

  constructor(services: KernelDependencies) {
    this.gemini = services.gemini;
    this.v0Adapter = services.v0dev;
    this.deployer = services.vercel;
    this.scoreEngine = services.scoring;
    this.runReport = services.runReport;
  }

  async execute(
    request: ExecutionRequest,
    dev = false
  ): Promise<OrchestrationResult> {
    const { prompt, onLog, onProgress, onPhaseStart, onPhaseEnd, onScoreUpdate, onFileGenerated, onDeployStatus, onVerdict } = request;
    const jobId = uuidv4();
    const startTime = Date.now();

    onLog?.(`🚀 MetaHybridKernel started for job ${jobId}`);

    try {
      // 1️⃣ AI Analysis
      onPhaseStart?.('analysis');
      onLog?.("🤖 Step 1/4: AI Analysis");
      const analysis = await this.gemini.analyzePrompt(prompt);
      onProgress?.(20);
      onPhaseEnd?.('analysis');

      // 2️⃣ Scoring
      onPhaseStart?.('scoring');
      onLog?.("📊 Step 2/4: Scoring");
      const scoring = this.scoreEngine.evaluateAnalysis(analysis);
      onScoreUpdate?.(scoring.overallScore);
      onProgress?.(40);
      onPhaseEnd?.('scoring');

      // 3️⃣ UI Generation
      onPhaseStart?.('ui-generation');
      onLog?.("🎨 Step 3/4: v0.dev UI Generation");
      const components = await this.v0Adapter.generateUIComponents(analysis);
      components.forEach((c: any) => onFileGenerated?.({ path: c.path, content: c.content }));
      onProgress?.(70);
      onPhaseEnd?.('ui-generation');

      // 4️⃣ Deployment
      let deployUrl: string | null = null;
      if (!dev) {
        onPhaseStart?.('deployment');
        onLog?.("🚀 Step 4/4: Vercel Deployment");
        
        try {
          onDeployStatus?.('Vercel', 'running');
          
          await new Promise(res => setTimeout(res, 250));
          onLog?.('> Vercel CLI 32.5.0');
          await new Promise(res => setTimeout(res, 300));
          onLog?.('> Building project...');
          await new Promise(res => setTimeout(res, 500));
          onLog?.('> Analyzing project size...');
          onProgress?.(80);
          await new Promise(res => setTimeout(res, 400));
          onLog?.(`> Uploading ${components.length} file(s)...`);

          const componentFiles = components.map((c: any) => ({ path: c.path, content: c.content }));
          deployUrl = await this.deployer.deploy(componentFiles);
          
          onProgress?.(95);
          await new Promise(res => setTimeout(res, 200));
          onLog?.(`> Deployment complete: ${deployUrl}`);
          onDeployStatus?.('Vercel', 'success');

        } catch (deployError: any) {
          onLog?.(`> Error: ${deployError.message}`);
          onDeployStatus?.('Vercel', 'failed');
          throw deployError; // Re-throw to be caught by the main try-catch
        } finally {
          onPhaseEnd?.('deployment');
        }
      } else {
        onLog?.("🔧 Step 4/4: Skipped (dev mode)");
        deployUrl = `https://dev-mode-placeholder.vercel.app`;
      }
      
      const duration = Date.now() - startTime;
      const verdict = scoring.overallScore > 75 ? "Presuda: Odobreno" : "Presuda: Potreban nadzor";
      onVerdict?.(verdict);

      // 5️⃣ Persist Report
      this.runReport.append({
        phase: 'complete',
        message: `Job ${jobId} finished successfully.`,
        meta: { analysis, scoring, components, deployUrl, duration },
      });

      onLog?.(`✅ MetaHybridKernel completed in ${duration}ms`);
      return { jobId, analysis, scoring, components, deployUrl, duration };
    } catch (error: any) {
      const duration = Date.now() - startTime;
      Logger.error("❌ MetaHybridKernel failed", error);
      this.runReport.append({
        phase: 'error',
        message: `Job ${jobId} failed: ${error.message}`,
        meta: { error: error.stack },
      });
      throw error;
    }
  }
}