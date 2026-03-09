import { useMemo, useEffect } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { nodeTypes } from '@/pages/FlowEditor/nodes';
import PlusEdge from '@/pages/FlowEditor/edges/PlusEdge';
import { useSimulationStore } from '@/store/simulationStore';
import type { FlowNode, FlowEdge } from '@/types/flow';
import './SimulationCanvas.css';

const edgeTypes = { plusEdge: PlusEdge };

export default function SimulationCanvas() {
  const nodes = useSimulationStore((s) => s.nodes);
  const edges = useSimulationStore((s) => s.edges);
  const activePath = useSimulationStore((s) => s.activePath);
  const currentStepIndex = useSimulationStore((s) => s.currentStepIndex);
  const coverage = useSimulationStore((s) => s.coverage);
  const status = useSimulationStore((s) => s.status);
  const { fitView } = useReactFlow();

  // Collect all validated node IDs
  const validatedNodeIds = useMemo(() => {
    const set = new Set<string>();
    for (const cov of coverage) {
      if (cov.validated) {
        for (const nid of cov.validatedNodeIds) set.add(nid);
      }
    }
    return set;
  }, [coverage]);

  const currentNodeId = activePath?.nodeIds[currentStepIndex] ?? null;
  const activeNodeIds = useMemo(() => new Set(activePath?.nodeIds || []), [activePath]);
  const activeEdgeIds = useMemo(() => new Set(activePath?.edgeIds || []), [activePath]);

  // Current edge: the edge leading to the current node
  const currentEdgeId = useMemo(() => {
    if (!activePath || currentStepIndex <= 0) return null;
    return activePath.edgeIds[currentStepIndex - 1] || null;
  }, [activePath, currentStepIndex]);

  // Auto-pan to current node
  useEffect(() => {
    if (currentNodeId && status === 'running') {
      setTimeout(() => {
        fitView({ nodes: [{ id: currentNodeId }], padding: 0.5, duration: 400 });
      }, 50);
    }
  }, [currentNodeId, status, fitView]);

  // Apply simulation classes to nodes
  const styledNodes: FlowNode[] = useMemo(() => {
    if (!activePath && status === 'idle') return nodes;

    return nodes.map((node) => {
      const isOnPath = activeNodeIds.has(node.id);
      const isCurrent = node.id === currentNodeId;
      const isValidated = validatedNodeIds.has(node.id);

      let className = '';
      if (status === 'running' || status === 'paused') {
        if (isCurrent) className = 'simNodeCurrent';
        else if (isOnPath) className = 'simNodeActive';
        else className = 'simNodeDimmed';
      }
      if (isValidated) className += ' simNodeValidated';

      return { ...node, className: className.trim() || undefined };
    });
  }, [nodes, activePath, currentNodeId, activeNodeIds, validatedNodeIds, status]);

  // Apply simulation styles to edges
  const styledEdges: FlowEdge[] = useMemo(() => {
    if (!activePath && status === 'idle') return edges;

    return edges.map((edge) => {
      const isOnPath = activeEdgeIds.has(edge.id);
      const isCurrent = edge.id === currentEdgeId;

      if (status === 'running' || status === 'paused') {
        if (isCurrent) {
          return {
            ...edge,
            animated: true,
            style: { stroke: '#0070f2', strokeWidth: 3 },
          };
        }
        if (isOnPath) {
          return {
            ...edge,
            style: { stroke: '#0070f2', strokeWidth: 2.5 },
          };
        }
        return {
          ...edge,
          style: { stroke: '#d9d9d9', strokeWidth: 1, opacity: 0.4 },
        };
      }
      return edge;
    });
  }, [edges, activePath, activeEdgeIds, currentEdgeId, status]);

  return (
    <div className="simCanvasArea">
      <ReactFlow
        nodes={styledNodes}
        edges={styledEdges}
        nodeTypes={nodeTypes as any}
        edgeTypes={edgeTypes as any}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        proOptions={{ hideAttribution: true }}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        panOnDrag
        zoomOnScroll
      >
        <Background gap={20} size={1} />
        <Controls showInteractive={false} />
        <MiniMap />
      </ReactFlow>
    </div>
  );
}
