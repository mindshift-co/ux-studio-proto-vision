import type { FlowNodeData } from '@/types/flow';
import type { PerformActionNodeConfig } from '@/types/node';
import BaseNode from './BaseNode';

export default function PerformActionNode({ id, data }: { id: string; data: FlowNodeData }) {
  const config = data.config as PerformActionNodeConfig;
  return (
    <BaseNode
      id={id}
      data={data}
      icon="action"
      accentColor="#1a3e72"
      extraContent={
        config.actionType ? (
          <span style={{ fontSize: '0.6875rem', color: 'var(--sapContent_LabelColor)' }}>
            {config.actionType}
          </span>
        ) : undefined
      }
    />
  );
}
