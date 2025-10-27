
// This file simulates the server-side API.
import { MetaHybridKernel } from '../src/core/MetaHybridKernel';
import { GeminiService } from "../src/services/GeminiService";
import { V0DevAdapter } from "../src/services/V0DevAdapter";
import { VercelDeployer } from "../src/services/VercelDeployer";
import { ScoringEngine } from "../src/core/ScoringEngine";
import { RunReport } from "../src/services/RunReport";
import { KernelEvent, KernelRequest } from './kernelService';

// The "backend" holds the kernel instance.
// NOTE: This will fail if API_KEY is not set in the environment.
let kernel: MetaHybridKernel | null = null;
try {
  kernel = new MetaHybridKernel({
    gemini: new GeminiService(process.env.API_KEY!),
    v0dev: new V0DevAdapter("mock-key"),
    vercel: new VercelDeployer("mock-key"),
    scoring: new ScoringEngine(),
    runReport: new RunReport(),
  });
} catch (e) {
  console.error("Failed to initialize MetaHybridKernel, likely due to a missing API key.", e);
}


/**
 * Simulates a server endpoint that starts an orchestration and streams back events.
 * @param request The user's request from the client.
 * @param onEvent A callback function to send events back to the client (simulating SSE push).
 */
export async function startOrchestration(
    request: KernelRequest,
    onEvent: (event: KernelEvent) => void
) {
    if (!kernel) {
      const errorMsg = "Kernel is not initialized. Check for API key errors.";
      onEvent({ type: "error", error: errorMsg });
      throw new Error(errorMsg);
    }

    // Simulate the initial API response and setup for streaming.
    onEvent({ type: "phase:start", phase: "orchestration" });
    onEvent({ type: "log", message: `Kernel invoked: ${request.kernel}` });
    onEvent({ type: "progress", value: 2 });
    
    try {
        // Wire the kernel's callbacks to the `onEvent` function.
        await kernel.execute({
            prompt: request.prompt,
            onPhaseStart: (phase) => onEvent({ type: "phase:start", phase }),
            onPhaseEnd: (phase) => onEvent({ type: "phase:end", phase }),
            onLog: (message) => onEvent({ type: "log", message }),
            onProgress: (value) => onEvent({ type: "progress", value }),
            onFileGenerated: (file) =>
                onEvent({ type: "file:generated", path: file.path, content: file.content }),
            onDeployStatus: (provider, status) =>
                onEvent({ type: "deploy:status", provider, status }),
            onScoreUpdate: (score) => onEvent({ type: "score:update", score }),
            onVerdict: (verdict) => onEvent({ type: "verdict", verdict }),
        });

        // Final events indicating completion.
        onEvent({ type: "progress", value: 100 });
        onEvent({ type: "done" });

    } catch (e: any) {
        // If the kernel throws, send an error event.
        const errorMessage = e?.message ?? "Unknown kernel execution error";
        onEvent({ type: "error", error: errorMessage });
        // Also re-throw so the caller's try/catch can handle it.
        throw new Error(errorMessage);
    }
}
