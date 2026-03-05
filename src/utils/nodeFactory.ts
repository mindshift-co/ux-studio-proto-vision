import type { FlowNodeType, NodeConfig } from '@/types/node';
import type { FlowNode } from '@/types/flow';

let nodeIdCounter = 100;

const defaultConfigs: Record<FlowNodeType, () => NodeConfig> = {
  trigger: () => ({ event: 'custom.event', description: 'Custom trigger' }),
  end: () => ({ reason: '' }),
  sendMessage: () => ({
    nodeName: 'New Message',
    sourceText: '',
    enabledChannels: ['email' as const],
    channelContents: {
      email: { status: 'placeholder' as const, body: '', subject: '' },
    },
  }),
  decision: () => ({ condition: '', yesLabel: 'Yes', noLabel: 'No' }),
  wait: () => ({ duration: 1, unit: 'hours' as const }),
  aiAssistant: () => ({ model: 'SAP AI Core', task: '', prompt: '' }),
  performAction: () => ({ actionType: '', description: '' }),
};

const defaultLabels: Record<FlowNodeType, string> = {
  trigger: 'New Trigger',
  end: 'End',
  sendMessage: 'Send Message',
  decision: 'Decision',
  wait: 'Wait',
  aiAssistant: 'AI Assistant',
  performAction: 'Perform Action',
};

const nodeTypeMap: Record<FlowNodeType, string> = {
  trigger: 'triggerNode',
  end: 'endNode',
  sendMessage: 'sendMessageNode',
  decision: 'decisionNode',
  wait: 'waitNode',
  aiAssistant: 'aiAssistantNode',
  performAction: 'performActionNode',
};

export function createNode(
  flowNodeType: FlowNodeType,
  position: { x: number; y: number },
): FlowNode {
  const id = `node-${++nodeIdCounter}`;
  return {
    id,
    type: nodeTypeMap[flowNodeType],
    position,
    data: {
      type: flowNodeType,
      label: defaultLabels[flowNodeType],
      config: defaultConfigs[flowNodeType](),
    },
  };
}
