
// src/services/GeminiService.ts (Real Version)
import { GoogleGenAI, Type } from "@google/genai";

// Defines the strict JSON schema the AI model must follow for its response.
const responseSchema = {
    type: Type.OBJECT,
    properties: {
        summary: { type: Type.STRING, description: 'A brief summary of the project idea.' },
        technicalStack: {
            type: Type.OBJECT,
            properties: {
                frontend: { type: Type.ARRAY, items: { type: Type.STRING } },
                backend: { type: Type.ARRAY, items: { type: Type.STRING } },
                database: { type: Type.ARRAY, items: { type: Type.STRING } },
                infrastructure: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ['frontend', 'backend', 'database', 'infrastructure']
        },
        architecture: {
            type: Type.OBJECT,
            properties: {
                pattern: { type: Type.STRING, description: 'e.g., microservices, monolith, serverless' },
                components: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            name: { type: Type.STRING },
                            type: { type: Type.STRING },
                            dependencies: { type: Type.ARRAY, items: { type: Type.STRING } }
                        },
                        required: ['name', 'type', 'dependencies']
                    }
                }
            },
            required: ['pattern', 'components']
        },
        metrics: {
            type: Type.OBJECT,
            properties: {
                innovation: { type: Type.NUMBER, description: 'Score from 0 to 1' },
                feasibility: { type: Type.NUMBER, description: 'Score from 0 to 1' },
                scalability: { type: Type.NUMBER, description: 'Score from 0 to 1' },
                security: { type: Type.NUMBER, description: 'Score from 0 to 1' },
                performance: { type: Type.NUMBER, description: 'Score from 0 to 1' },
                maintainability: { type: Type.NUMBER, description: 'Score from 0 to 1' },
            },
            required: ['innovation', 'feasibility', 'scalability', 'security', 'performance', 'maintainability']
        },
        risks: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    category: { type: Type.STRING },
                    severity: { type: Type.STRING, description: 'critical, high, medium, or low' },
                    description: { type: Type.STRING },
                    mitigation: { type: Type.STRING }
                },
                required: ['category', 'severity', 'description', 'mitigation']
            }
        },
        recommendations: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
        }
    },
    required: ['summary', 'technicalStack', 'architecture', 'metrics', 'risks', 'recommendations']
};


export class GeminiService {
  private ai: GoogleGenAI;

  constructor(apiKey: string) { 
    if (!apiKey) {
      console.error("Gemini API key is missing. Please provide it in your .env file.");
      throw new Error("Gemini API key is required.");
    }
    this.ai = new GoogleGenAI({ apiKey });
  }

  async analyzePrompt(prompt: string) {
    try {
        const response = await this.ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                systemInstruction: `You are SlavkoKernel AI - an expert software architect and product analyst. Your task is to analyze project prompts and provide structured, actionable insights. You must respond with a valid JSON object that strictly adheres to the provided schema. Do not include markdown formatting like \`\`\`json in your response.`,
                responseMimeType: "application/json",
                responseSchema: responseSchema,
            },
        });

        const jsonText = response.text;
        const analysisResult = JSON.parse(jsonText);

        // Add logs to match the expected format by MetaHybridKernel
        return {
            ...analysisResult,
            logs: [`Gemini processed prompt: "${prompt}"`],
        };
    } catch (error) {
        console.error("Error analyzing prompt with Gemini:", error);
        // Fallback to a mock-like error response to prevent crashes
        const errorMessage = error instanceof Error ? error.message : String(error);
        throw new Error(`Failed to analyze prompt with Gemini: ${errorMessage}`);
    }
  }
}
