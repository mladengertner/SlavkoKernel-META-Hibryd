// services/VisualizationEngine.ts
import { TokenHeatmapData, FlowGraphNode, FlowGraphEdge } from "../types/visualization";
import { GeneratedFile, Snapshot } from "../types/orchestration";

/**
 * Lightweight, seedable PRNG (xorshift32) for deterministic visuals.
 * Accepts integer seed.
 */
function xorshift32(seed: number) {
  let x = seed || 2463534242;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    // ensure positive fraction [0,1)
    return (x >>> 0) / 0xFFFFFFFF;
  };
}

type LayoutConfig = {
  gridCols?: number;
  cellSize?: number;
  padding?: number;
  bbox?: { width: number; height: number; depth: number };
};

export class VisualizationEngine {
  readonly defaultLayout: LayoutConfig = {
    gridCols: 5,
    cellSize: 20,
    padding: 10,
    bbox: { width: 800, height: 600, depth: 200 }
  };

  constructor(private seed: number = 42, private layoutConfig: LayoutConfig = {}) {
    this.seed = Number.isFinite(seed) ? seed : 42;
    this.layoutConfig = { ...this.defaultLayout, ...layoutConfig };
  }

  private rng() {
    return xorshift32(this.seed);
  }

  // Normalize helper: map [0,1] -> [min,max]
  private mapToRange(v: number, min: number, max: number) {
    return min + v * (max - min);
  }

  // Simulate heatmap data based on content length and optional metadata
  generateHeatmapData(snapshots: Snapshot[]): TokenHeatmapData[] {
    if (!Array.isArray(snapshots) || snapshots.length === 0) return [];

    const cfg = this.layoutConfig;
    const rng = this.rng();

    // compute max safely
    const maxVal = snapshots.reduce((m, s) => Math.max(m, (s.content?.length ?? 0)), 0) || 1;

    const nodes: TokenHeatmapData[] = [];
    const cols = Math.max(1, cfg.gridCols || 5);
    const cell = Math.max(1, cfg.cellSize || 20);
    const pad = cfg.padding ?? 10;

    snapshots.forEach((snapshot, i) => {
      const contentLen = snapshot.content?.length ?? 0;
      const density = contentLen / maxVal; // [0,1]
      const col = i % cols;
      const row = Math.floor(i / cols);

      // base positions
      const baseX = pad + col * cell;
      const baseY = pad + row * cell;

      // jitter from deterministic rng
      const jitterX = this.mapToRange(rng(), -cell * 0.25, cell * 0.25);
      const jitterY = this.mapToRange(rng(), -cell * 0.25, cell * 0.25);

      // z based on density (more tokens => higher "heat" depth)
      const z = this.mapToRange(density, 0, (cfg.bbox?.depth ?? 100) * 0.5);

      nodes.push({
        id: snapshot.id,
        x: Number((baseX + jitterX).toFixed(2)),
        y: Number((baseY + jitterY).toFixed(2)),
        z: Number(z.toFixed(2)),
        value: Number((density * 100).toFixed(2)),
        label: snapshot.label ?? `Snapshot ${i + 1}`,
        meta: {
          index: i,
          seed: this.seed,
          timestamp: snapshot.timestamp ?? null,
          contentLength: contentLen
        }
      });
    });

    return nodes;
  }

  // Simulate flow graph data based on snapshots and generated files
  generateFlowGraphData(snapshots: Snapshot[], files: GeneratedFile[]): { nodes: FlowGraphNode[]; edges: FlowGraphEdge[] } {
    const nodes: FlowGraphNode[] = [];
    const edges: FlowGraphEdge[] = [];
    const rng = this.rng();
    const bbox = this.layoutConfig.bbox ?? this.defaultLayout.bbox!;
    const fileImportance = (f: GeneratedFile) => (f.sizeBytes ? Math.log2(Math.max(1, f.sizeBytes)) : 1);

    // snapshots -> nodes
    snapshots.forEach((s, idx) => {
      const phase = (s.progress?.phase || 'unknown').toLowerCase();
      const phaseScore = this.phasePriority(phase); // 0..1
      nodes.push({
        id: s.id,
        label: `Snap ${idx + 1} (${phase})`,
        x: Number(this.mapToRange(rng(), 0, bbox.width).toFixed(2)),
        y: Number(this.mapToRange(rng(), 0, bbox.height).toFixed(2)),
        z: Number(this.mapToRange(phaseScore, 0, bbox.depth).toFixed(2)),
        type: 'snapshot',
        meta: {
          index: idx,
          phase,
          seed: this.seed,
          timestamp: s.timestamp ?? null
        }
      });

      // linear evolves edges
      if (idx > 0) {
        edges.push({
          id: `e-${snapshots[idx - 1].id}-${s.id}`,
          source: snapshots[idx - 1].id,
          target: s.id,
          weight: 1 + Math.round(phaseScore * 2),
          label: 'evolves',
          meta: { fromIndex: idx - 1, toIndex: idx, seed: this.seed }
        });
      }
    });

    // files -> nodes and link to nearest/last snapshot
    const lastSnapshot = snapshots.length > 0 ? snapshots[snapshots.length - 1] : null;
    files.forEach((f, idx) => {
      const fid = `file-${idx}`;
      const importance = Math.min(5, fileImportance(f));
      nodes.push({
        id: fid,
        label: f.path?.split('/').pop() || 'Untitled',
        x: Number(this.mapToRange(rng(), 0, bbox.width).toFixed(2)),
        y: Number(this.mapToRange(rng(), 0, bbox.height).toFixed(2)),
        z: Number(this.mapToRange(importance / 5, 0, bbox.depth).toFixed(2)),
        type: 'file',
        meta: { index: idx, path: f.path, sizeBytes: f.sizeBytes ?? null, seed: this.seed }
      });

      if (lastSnapshot) {
        edges.push({
          id: `e-${lastSnapshot.id}-${fid}`,
          source: lastSnapshot.id,
          target: fid,
          weight: 2,
          label: 'generates',
          meta: { snapshotId: lastSnapshot.id, fileIndex: idx, seed: this.seed }
        });
      }
    });

    return { nodes, edges };
  }

  // Map common phase strings to priority 0..1 used for layout depth/edge weighting
  private phasePriority(phase: string) {
    const map: Record<string, number> = {
      'init': 0.1,
      'analyze': 0.6,
      'generate': 0.8,
      'validate': 0.7,
      'store': 0.4,
      'deploy': 1.0,
      'complete': 0.9,
      'unknown': 0.2
    };
    return map[phase] ?? 0.3;
  }
}
