// hooks/useVisualization.ts

import { useState, useCallback, useEffect, useMemo } from 'react';
import { VisualizationState, VisualizationConfig, TokenHeatmapData, FlowGraphNode, FlowGraphEdge } from '../types/visualization';
import { VisualizationEngine } from '../services/VisualizationEngine';
import { GeneratedFile, Snapshot } from '../types/orchestration';

const initialConfig: VisualizationConfig = {
  animationSpeed: 'normal',
  blurAmount: 0,
  showHeatmap: false,
  showFlowGraph: false,
  intensityScale: 1.0,
};

export const useVisualization = (snapshots: Snapshot[], files: GeneratedFile[]) => {
  const [visualizationState, setVisualizationState] = useState<VisualizationState>({
    heatmapData: [],
    flowGraphNodes: [],
    flowGraphEdges: [],
    config: initialConfig,
    isLoadingData: false,
    error: null,
  });

  const visualizationEngine = useMemo(() => new VisualizationEngine(), []);

  const generateVisualizationData = useCallback(() => {
    setVisualizationState(prev => ({ ...prev, isLoadingData: true, error: null }));
    try {
      const heatmap = visualizationEngine.generateHeatmapData(snapshots);
      const { nodes, edges } = visualizationEngine.generateFlowGraphData(snapshots, files);

      setVisualizationState(prev => ({
        ...prev,
        heatmapData: heatmap,
        flowGraphNodes: nodes,
        flowGraphEdges: edges,
        isLoadingData: false,
      }));
    } catch (err) {
      console.error("Error generating visualization data:", err);
      setVisualizationState(prev => ({
        ...prev,
        isLoadingData: false,
        error: "Failed to generate visualization data.",
      }));
    }
  }, [snapshots, files, visualizationEngine]);

  const updateConfig = useCallback((updates: Partial<VisualizationConfig>) => {
    setVisualizationState(prev => ({
      ...prev,
      config: { ...prev.config, ...updates },
    }));
  }, []);

  // Regenerate data when snapshots or files change
  useEffect(() => {
    if (snapshots.length > 0 || files.length > 0) {
      generateVisualizationData();
    } else if (snapshots.length === 0 && files.length === 0) {
        // Clear visualization when there are no messages
        setVisualizationState(prev => ({
            ...prev,
            heatmapData: [],
            flowGraphNodes: [],
            flowGraphEdges: [],
            isLoadingData: false,
            error: null,
        }));
    }
  }, [snapshots, files, generateVisualizationData]);

  return {
    visualizationState,
    updateConfig,
    generateVisualizationData, // Exposed if manual refresh is needed
  };
};