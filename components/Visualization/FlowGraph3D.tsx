


// components/Visualization/FlowGraph3D.tsx

import React from 'react';
import { FlowGraphNode, FlowGraphEdge, VisualizationConfig } from '../../types/visualization';

interface FlowGraph3DProps {
  nodes: FlowGraphNode[];
  edges: FlowGraphEdge[];
  config: VisualizationConfig;
}

export const FlowGraph3D: React.FC<FlowGraph3DProps> = ({ nodes, edges, config }) => {
  if (!config.showFlowGraph) return null;

  const animationClass = config.animationSpeed === 'slow' ? 'animate-pulse-slow' : 
                         config.animationSpeed === 'fast' ? 'animate-pulse-fast' : '';

  return (
    <div className="relative w-full h-64 bg-brand-surface rounded-lg p-4 flex flex-col items-center justify-center overflow-hidden border border-brand-border">
      <h4 className="text-lg font-semibold text-brand-text mb-2 z-10">Flow Graph (3D)</h4>
      <p className="text-brand-text-muted text-center text-sm mb-4 z-10">
        This is a placeholder for a 3D visualization of the generation flow.
        Actual 3D rendering would be powered by a library like Three.js.
      </p>

      {nodes.length > 0 || edges.length > 0 ? (
        <div className="relative w-full max-w-md h-40 transform-gpu rotate-x-30 rotate-y-15 perspective-1000 border border-brand-border rounded-lg p-2">
          {nodes.slice(0, 10).map(node => ( // Display a limited number for the visual
            <div
              key={node.id}
              className={`absolute p-1 text-xs text-white rounded-full shadow-md hover:scale-110 transition-transform duration-200 ease-out ${animationClass}`}
              style={{
                // Adaptive Accentuation: Node color based on type
                backgroundColor: node.type === 'file' ? 'var(--brand-accent-purple)' : 'var(--brand-primary)',
                left: `${node.x * 0.8}%`,
                top: `${node.y * 0.8}%`,
                transform: `translate3d(${node.x * 0.1}px, ${node.y * 0.1}px, ${node.z}px) scale(${node.type === 'file' ? 1.2 : 1})`,
                zIndex: Math.round(node.z) // Simple z-index based on z-depth
              }}
              title={`${node.label} (${node.type})`}
            >
              <span className="truncate max-w-[60px] block">{node.label.substring(0, 8)}...</span>
            </div>
          ))}
          {/* Edges are harder to represent with simple divs without exact positioning. 
              A visual indicator would suffice for a placeholder. */}
          {edges.length > 0 && (
            <div className="absolute inset-0 flex items-center justify-center text-brand-text-muted text-sm opacity-50">
              {edges.length} connections
            </div>
          )}
        </div>
      ) : (
        <p className="text-brand-text-muted text-sm z-10">No flow graph data available yet.</p>
      )}

      <div className="absolute inset-0 bg-gradient-to-br from-brand-accent-green/10 to-brand-accent-purple/10 opacity-50 z-0" />
    </div>
  );
};