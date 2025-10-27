import React from "react";

interface FlowGraphProps {
    files: Array<{ path: string; content: string }>;
    logs: string[];
}

export const FlowGraph: React.FC<FlowGraphProps> = ({ files, logs }) => {
  // Simple evolving graph: nodes from files, edges from log order
  return (
    <div className="flowgraph" aria-label="Flow graph visualization">
      <svg width="100%" height="100%" aria-hidden="true">
        {files.map((f, idx) => (
          <g key={f.path} transform={`translate(${30 + (idx % 8) * 40}, ${30 + Math.floor(idx / 8) * 30})`}>
            <circle r={8} fill="var(--primary-hover)">
              <title>{f.path}</title>
            </circle>
            <text x={12} y={4} fontSize="10" fill="var(--text-muted)">{`f${idx}`}</text>
            {idx > 0 && (
              <line
                x1={-32}
                y1={0}
                x2={-8}
                y2={0}
                stroke="var(--primary)"
                strokeWidth={1.5}
              />
            )}
          </g>
        ))}
      </svg>
      {/* Tooltip list */}
      <div className="audit-tooltips" role="log">
        {logs.slice(-5).map((l, i) => (
          <div key={i} className="audit-tooltip">{l}</div>
        ))}
      </div>
    </div>
  );
}