import type { FlowNodeData } from '@/types/flow';
import type { AIAssistantNodeConfig } from '@/types/node';
import BaseNode from './BaseNode';

export default function AIAssistantNode({ id, data }: { id: string; data: FlowNodeData }) {
  const config = data.config as AIAssistantNodeConfig;
  return (
    <BaseNode
      id={id}
      data={data}
      icon="ai"
      accentColor="#7800a3"
      extraContent={
        <span className="modelBadge">{config.model}</span>
      }
    />
  );
}
