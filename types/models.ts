export interface Model {
  id: string;
  name: string;
  version: string;
  description: string;
}

export const MODELS: Model[] = [
  {
    id: 'gemini-2.5-flash',
    name: 'Gemini Flash 2.5',
    version: '2.5',
    description: 'The fastest and most versatile model for general purpose tasks.',
  },
  {
    id: 'gemini-2.5-pro',
    name: 'Gemini Pro 2.5',
    version: '2.5 Pro',
    description: 'The most capable model for complex reasoning, coding, and creative tasks.',
  },
];