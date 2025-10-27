


// components/Visualization/TokenHeatmap3D.tsx

import React from 'react';
import { TokenHeatmapData, VisualizationConfig } from '../../types/visualization';

interface TokenHeatmap3DProps {
  data: TokenHeatmapData[];
  config: VisualizationConfig;
}

export const TokenHeatmap3D: React.FC<TokenHeatmap3DProps> = ({ data, config }) => {
  if (!config.showHeatmap) return null;

  const animationClass = config.animationSpeed === 'slow' ? 'animate-pulse-slow' : 
                         config.animationSpeed === 'fast' ? 'animate-pulse-fast' : '';

  return (
    <div className="relative w-full h-64 bg-brand-surface rounded-lg p-4 flex flex-col items-center justify-center overflow-hidden border border-brand-border">
      <h4 className="text-lg font-semibold text-brand-text mb-2 z-10">Token Heatmap (3D)</h4>
      <p className="text-brand-text-muted text-center text-sm mb-4 z-10">
        This is a placeholder for a 3D visualization of token activity.
        Actual 3D rendering would be powered by a library like Three.js.
      </p>
      
      {data.length > 0 ? (
        <div className="grid grid-cols-5 gap-1.5 w-full max-w-xs h-32 transform-gpu rotate-x-45 rotate-z-45 perspective-1000">
          {data.slice(0, 25).map((item, index) => ( // Display a limited number for the visual
            <div
              key={item.id}
              className={`relative w-full h-full rounded-sm transition-all duration-300 ease-out 
                          hover:scale-110 flex items-center justify-center text-xs text-white ${animationClass}`}
              style={{
                // Green to Orange gradient based on value, using new brand accents
                backgroundColor: `hsla(${60 * (1 - (item.value / 100)) + 60}, 70%, 50%, ${0.2 + (item.value / 100) * 0.8 * config.intensityScale})`, // Hue from green to orange
                transform: `translate3d(${item.x * 0}px, ${item.y * 0}px, ${item.z}px) scale(${1 + (item.value / 100) * 0.5})`, // Simulate depth/scale
                opacity: `${0.5 + (item.value / 100) * 0.5}`
              }}
              title={`${item.label}: ${item.value.toFixed(1)}`}
            >
              {/* No actual text in cells to avoid clutter, relying on title */}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-brand-text-muted text-sm z-10">No heatmap data available yet.</p>
      )}

      {/* A subtle background gradient to give a sense of depth */}
      <div className="absolute inset-0 bg-gradient-to-br from-brand-accent-purple/10 to-brand-primary/10 opacity-50 z-0" />
    </div>
  );
};