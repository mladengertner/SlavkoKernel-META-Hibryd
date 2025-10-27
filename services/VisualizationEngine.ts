// services/VisualizationEngine.ts

import { TokenHeatmapData, FlowGraphNode, FlowGraphEdge } from "../types/visualization";
import { GeneratedFile, Snapshot } from "../types/orchestration";

export class VisualizationEngine {
  // Simulate heatmap data based on content length or other factors
  generateHeatmapData(snapshots: Snapshot[]): TokenHeatmapData[] {
    if (!snapshots || snapshots.length === 0) return [];

    const data: TokenHeatmapData[] = [];
    let xOffset = 0;
    const maxVal = snapshots.reduce((max, s) => Math.max(max, s.content.length), 0);

    snapshots.forEach((snapshot, index) => {
      // Simple simulation: value based on content length
      const value = snapshot.content.length / (maxVal || 1) * 100;
      data.push({
        id: snapshot.id,
        x: xOffset + (index % 5) * 20, // Arrange in a grid-like pattern
        y: Math.floor(index / 5) * 20,
        z: Math.random() * 50, // Some random depth for 3D feel
        value: parseFloat(value.toFixed(2)),
        label: `Snapshot ${index + 1}`
      });
      if ((index + 1) % 5 === 0) xOffset += 10;
    });
    return data;
  }

  // Simulate flow graph data based on snapshots or generated files
  generateFlowGraphData(snapshots: Snapshot[], files: GeneratedFile[]): { nodes: FlowGraphNode[]; edges: FlowGraphEdge[] } {
    const nodes: FlowGraphNode[] = [];
    const edges: FlowGraphEdge[] = [];

    // Add snapshots as nodes
    snapshots.forEach((snapshot, index) => {
      nodes.push({
        id: snapshot.id,
        label: `Snap ${index + 1} (${snapshot.progress.phase.toLowerCase()})`,
        x: Math.random() * 100,
        y: Math.random() * 100,
        z: Math.random() * 50,
        type: 'snapshot'
      });
      if (index > 0) {
        edges.push({
          id: `e-${snapshots[index-1].id}-${snapshot.id}`,
          source: snapshots[index-1].id,
          target: snapshot.id,
          weight: 1,
          label: 'evolves'
        });
      }
    });

    // Add files as nodes and link to last snapshot if available
    files.forEach((file, index) => {
      const fileNodeId = `file-${index}`;
      nodes.push({
        id: fileNodeId,
        label: file.path.split('/').pop() || 'Untitled',
        x: Math.random() * 100,
        y: Math.random() * 100,
        z: Math.random() * 50,
        type: 'file'
      });
      if (snapshots.length > 0) {
        edges.push({
          id: `e-${snapshots[snapshots.length-1].id}-${fileNodeId}`,
          source: snapshots[snapshots.length-1].id,
          target: fileNodeId,
          weight: 2,
          label: 'generates'
        });
      }
    });

    return { nodes, edges };
  }
}