// src/services/V0DevAdapter.ts (Mock Version)
export class V0DevAdapter {
  constructor(apiKey: string) { /* API key is ignored in mock */ }
  
  async generateUIComponents(analysis: any) {
    await new Promise(res => setTimeout(res, 400)); // Simulate delay
    const components = (analysis?.architecture?.components || []).map((c: any) => ({
      path: `src/components/${c.name}.tsx`,
      content: `// Generated mock component for ${c.name}\nimport React from "react";\n\nexport const ${c.name} = () => <div>${c.name} Component</div>;`,
    }));
    return components;
  }
}