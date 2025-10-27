import React from "react";

interface TokenHeatmapProps {
    files: Array<{ path: string; content: string }>;
    progress: number;
}

export const TokenHeatmap: React.FC<TokenHeatmapProps> = ({ files, progress }) => {
  // Pseudo-3D pulse grid driven by progress and file count
  const cells = Math.max(50, files.length * 10);
  
  return (
    <div className="heatmap h-full" aria-label="Token heatmap visualization">
      {Array.from({ length: 200 }).map((_, i) => (
        <div
          key={i}
          className="heatmap-cell"
          style={{
            animationDelay: `${(i % 10) * 100}ms`,
            opacity: 0.5 + 0.5 * Math.sin((progress / 100) * Math.PI + i * 0.05),
          }}
          title={`Cell ${i} | Progress ${progress}%`}
        />
      ))}
    </div>
  );
}