// types/visualization.ts

export interface TokenHeatmapData {
  id: string;
  x: number;
  y: number;
  z: number;
  value: number; // e.g., token activity, probability
  label?: string;
  meta?: Record<string, any>;
}

export interface FlowGraphNode {
  id: string;
  label: string;
  x: number;
  y: number;
  z: number;
  type?: string; // e.g., 'model_output', 'user_input', 'internal_thought'
  meta?: Record<string, any>;
}

export interface FlowGraphEdge {
  id: string;
  source: string;
  target: string;
  weight?: number;
  label?: string;
  meta?: Record<string, any>;
}

export interface VisualizationConfig {
  animationSpeed: 'slow' | 'normal' | 'fast';
  blurAmount: number; // 0-100
  showHeatmap: boolean;
  showFlowGraph: boolean;
  intensityScale: number; // For heatmap
}

export interface VisualizationState {
  heatmapData: TokenHeatmapData[];
  flowGraphNodes: FlowGraphNode[];
  flowGraphEdges: FlowGraphEdge[];
  config: VisualizationConfig;
  isLoadingData: boolean;
  error: string | null;
}