import TriggerNode from './TriggerNode';
import EndNode from './EndNode';
import SendMessageNode from './SendMessageNode';
import DecisionNode from './DecisionNode';
import WaitNode from './WaitNode';
import AIAssistantNode from './AIAssistantNode';
import PerformActionNode from './PerformActionNode';

export const nodeTypes = {
  triggerNode: TriggerNode,
  endNode: EndNode,
  sendMessageNode: SendMessageNode,
  decisionNode: DecisionNode,
  waitNode: WaitNode,
  aiAssistantNode: AIAssistantNode,
  performActionNode: PerformActionNode,
};
