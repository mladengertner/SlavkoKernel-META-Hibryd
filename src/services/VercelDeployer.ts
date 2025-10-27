// src/services/VercelDeployer.ts (Mock Version)
export class VercelDeployer {
  constructor(apiKey: string) { /* API key is ignored in mock */ }

  async deploy(files: Array<{ path: string; content: string }>) {
    await new Promise(res => setTimeout(res, 500)); // Simulate delay
    return `https://mock-deploy-${Date.now()}.vercel.app`;
  }
}