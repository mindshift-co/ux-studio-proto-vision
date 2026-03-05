import { create } from 'zustand';
import {
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  type OnNodesChange,
  type OnEdgesChange,
  type OnConnect,
} from '@xyflow/react';
import type { FlowNode, FlowEdge } from '@/types/flow';
import type { FlowNodeData } from '@/types/flow';

interface FlowStoreState {
  flowId: string | null;
  nodes: FlowNode[];
  edges: FlowEdge[];
  selectedNodeId: string | null;

  setFlow: (flowId: string, nodes: FlowNode[], edges: FlowEdge[]) => void;
  onNodesChange: OnNodesChange<FlowNode>;
  onEdgesChange: OnEdgesChange<FlowEdge>;
  onConnect: OnConnect;
  selectNode: (id: string | null) => void;
  updateNodeData: (id: string, data: Partial<FlowNodeData>) => void;
  addNode: (node: FlowNode) => void;
  insertNodeOnEdge: (edgeId: string, node: FlowNode) => void;
}

export const useFlowStore = create<FlowStoreState>((set, get) => ({
  flowId: null,
  nodes: [],
  edges: [],
  selectedNodeId: null,

  setFlow: (flowId, nodes, edges) => set({ flowId, nodes, edges, selectedNodeId: null }),

  onNodesChange: (changes) =>
    set({ nodes: applyNodeChanges(changes, get().nodes) }),

  onEdgesChange: (changes) =>
    set({ edges: applyEdgeChanges(changes, get().edges) }),

  onConnect: (connection) =>
    set({ edges: addEdge({ ...connection, type: 'plusEdge' }, get().edges) }),

  selectNode: (id) => set({ selectedNodeId: id }),

  updateNodeData: (id, data) =>
    set({
      nodes: get().nodes.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, ...data } } : n,
      ),
    }),

  addNode: (node) => set({ nodes: [...get().nodes, node] }),

  insertNodeOnEdge: (edgeId, node) => {
    const { nodes, edges } = get();
    const edge = edges.find((e) => e.id === edgeId);
    if (!edge) return;

    const newEdges = edges.filter((e) => e.id !== edgeId);
    newEdges.push({
      id: `e-${edge.source}-${node.id}`,
      source: edge.source,
      sourceHandle: edge.sourceHandle,
      target: node.id,
      type: 'plusEdge',
    });
    newEdges.push({
      id: `e-${node.id}-${edge.target}`,
      source: node.id,
      target: edge.target,
      targetHandle: edge.targetHandle,
      type: 'plusEdge',
    });

    set({ nodes: [...nodes, node], edges: newEdges });
  },
}));
