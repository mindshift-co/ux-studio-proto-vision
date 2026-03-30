import { create } from 'zustand';
import type { FlowNode, FlowEdge } from '@/types/flow';
import type {
  FlowPath,
  TestPersona,
  PathCoverage,
  SimulationStatus,
  StepExplanation,
} from '@/types/simulation';
import type {
  TriggerNodeConfig,
  SendMessageNodeConfig,
  WaitNodeConfig,
  DecisionNodeConfig,
  AIAssistantNodeConfig,
  PerformActionNodeConfig,
  EndNodeConfig,
  MessageChannel,
} from '@/types/node';
import { discoverPaths, generatePersonas } from '@/utils/graphAnalysis';

interface SimulationStoreState {
  flowId: string | null;
  nodes: FlowNode[];
  edges: FlowEdge[];
  paths: FlowPath[];
  personas: TestPersona[];
  activePersonaId: string | null;
  activePath: FlowPath | null;
  currentStepIndex: number;
  startStepIndex: number;
  status: SimulationStatus;
  stepExplanation: StepExplanation | null;
  coverage: PathCoverage[];
  activeChannel: MessageChannel | null;

  analyzeFlow: (flowId: string, nodes: FlowNode[], edges: FlowEdge[]) => void;
  selectPersona: (id: string) => void;
  nextStep: () => void;
  prevStep: () => void;
  markPathValidated: (pathId: string) => void;
  resetSimulation: () => void;
  setActiveChannel: (channel: MessageChannel) => void;
}

function buildExplanation(node: FlowNode, path: FlowPath, _stepIndex: number): StepExplanation {
  const { type, label, config } = node.data;

  switch (type) {
    case 'trigger': {
      const c = config as TriggerNodeConfig;
      return {
        type, nodeId: node.id, title: `Flow Triggered: ${label}`,
        description: c.description || `Flow begins when event "${c.event}" occurs.`,
      };
    }
    case 'sendMessage': {
      const c = config as SendMessageNodeConfig;
      const channel = c.enabledChannels?.[0] || 'email';
      return {
        type, nodeId: node.id, title: label,
        description: `Sends a ${channel} message: "${c.nodeName || 'Message'}"`,
        channel,
      };
    }
    case 'wait': {
      const c = config as WaitNodeConfig;
      return {
        type, nodeId: node.id, title: label,
        description: `Waiting ${c.duration} ${c.unit} before proceeding to the next step.`,
      };
    }
    case 'decision': {
      const c = config as DecisionNodeConfig;
      const choice = path.branchChoices.find((b) => b.decisionNodeId === node.id);
      return {
        type, nodeId: node.id, title: label,
        description: `Evaluates condition: "${c.condition}"`,
        branch: choice ? { taken: choice.branch, label: choice.label, reason: choice.reason } : undefined,
      };
    }
    case 'aiAssistant': {
      const c = config as AIAssistantNodeConfig;
      return {
        type, nodeId: node.id, title: label,
        description: `AI model "${c.model}" performs task: ${c.task}`,
      };
    }
    case 'performAction': {
      const c = config as PerformActionNodeConfig;
      return {
        type, nodeId: node.id, title: label,
        description: c.description || `Executes action: ${c.actionType}`,
      };
    }
    case 'end': {
      const c = config as EndNodeConfig;
      return {
        type, nodeId: node.id, title: 'Flow Complete',
        description: c.reason || 'The flow has reached its end.',
      };
    }
    default:
      return { type, nodeId: node.id, title: label, description: '' };
  }
}

export const useSimulationStore = create<SimulationStoreState>((set, get) => ({
  flowId: null,
  nodes: [],
  edges: [],
  paths: [],
  personas: [],
  activePersonaId: null,
  activePath: null,
  currentStepIndex: 0,
  startStepIndex: 0,
  status: 'idle',
  stepExplanation: null,
  coverage: [],
  activeChannel: null,

  analyzeFlow: (flowId, nodes, edges) => {
    const paths = discoverPaths(nodes, edges);
    const personas = generatePersonas(paths, nodes);
    const coverage: PathCoverage[] = paths.map((p) => ({
      pathId: p.id,
      validated: false,
      validatedNodeIds: [],
    }));
    set({ flowId, nodes, edges, paths, personas, coverage, status: 'idle', activePersonaId: null, activePath: null, currentStepIndex: 0, startStepIndex: 0, stepExplanation: null, activeChannel: null });
  },

  selectPersona: (id) => {
    const { personas, paths, nodes } = get();
    const persona = personas.find((p) => p.id === id);
    if (!persona) return;
    const path = paths.find((p) => p.id === persona.pathId);
    if (!path) return;

    const startIndex = 0;
    const startNode = nodes.find((n) => n.id === path.nodeIds[0]);
    set({
      activePersonaId: id,
      activePath: path,
      currentStepIndex: startIndex,
      startStepIndex: startIndex,
      status: 'running',
      stepExplanation: startNode ? buildExplanation(startNode, path, startIndex) : null,
      activeChannel: null,
    });
  },

  nextStep: () => {
    const { activePath, currentStepIndex, nodes } = get();
    if (!activePath) return;
    const nextIndex = currentStepIndex + 1;
    if (nextIndex >= activePath.nodeIds.length) return;
    const nodeId = activePath.nodeIds[nextIndex];
    const node = nodes.find((n) => n.id === nodeId);
    set({
      currentStepIndex: nextIndex,
      stepExplanation: node ? buildExplanation(node, activePath, nextIndex) : null,
      activeChannel: null,
    });
  },

  prevStep: () => {
    const { activePath, currentStepIndex, startStepIndex, nodes } = get();
    if (!activePath || currentStepIndex <= startStepIndex) return;
    const prevIndex = currentStepIndex - 1;
    const nodeId = activePath.nodeIds[prevIndex];
    const node = nodes.find((n) => n.id === nodeId);
    set({
      currentStepIndex: prevIndex,
      stepExplanation: node ? buildExplanation(node, activePath, prevIndex) : null,
      activeChannel: null,
    });
  },

  markPathValidated: (pathId) => {
    const { coverage, activePath } = get();
    const updated = coverage.map((c) =>
      c.pathId === pathId
        ? { ...c, validated: true, validatedNodeIds: activePath?.nodeIds || c.validatedNodeIds }
        : c,
    );
    const allValidated = updated.every((c) => c.validated);
    set({
      coverage: updated,
      status: allValidated ? 'completed' : 'idle',
      activePersonaId: null,
      activePath: null,
      currentStepIndex: 0,
      startStepIndex: 0,
      stepExplanation: null,
    });
  },

  resetSimulation: () => {
    const { flowId, nodes, edges } = get();
    if (flowId) get().analyzeFlow(flowId, nodes, edges);
  },

  setActiveChannel: (channel) => set({ activeChannel: channel }),
}));
