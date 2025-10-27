
import { startOrchestration } from './mockApi'; 

export type KernelEvent =
  | { type: "phase:start"; phase: string }
  | { type: "phase:end"; phase: string }
  | { type: "log"; message: string }
  | { type: "progress"; value: number }
  | { type: "file:generated"; path: string; content: string }
  | { type: "deploy:status"; provider: string; status: string }
  | { type: "score:update"; score: number }
  | { type: "verdict"; verdict: string }
  | { type: "done" }
  | { type: "error"; error: string };

export interface KernelRequest {
  prompt: string;
  kernel: "hybrid" | "slavko_v1" | "slavko_v1_1" | "slavko_v2";
  providers?: { v0?: boolean; vercel?: boolean };
}

type Listener = (event: KernelEvent) => void;

class KernelService {
  private listeners = new Set<Listener>();

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit(event: KernelEvent) {
    this.listeners.forEach((fn) => fn(event));
  }

  async run(req: KernelRequest) {
    // This now simulates making an API call and listening for SSE.
    // The `startOrchestration` function from our mock API will handle the logic
    // and call `this.emit` for each event it receives from the "backend".
    try {
        // The mock API call. We pass `this.emit.bind(this)` as the callback
        // to simulate the SSE listener pushing events to this service.
        await startOrchestration(req, this.emit.bind(this));
    } catch (e: any) {
        // The error is emitted from the mock API layer, but we catch here
        // to ensure the consuming hook's try/catch also works as expected.
        console.error("Kernel run failed at service layer:", e);
    }
  }
}

export const kernelService = new KernelService();
