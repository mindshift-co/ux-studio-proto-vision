import type { FlowNodeData } from '@/types/flow';
import type { WaitNodeConfig } from '@/types/node';
import BaseNode from './BaseNode';

export default function WaitNode({ id, data }: { id: string; data: FlowNodeData }) {
  const config = data.config as WaitNodeConfig;
  return (
    <BaseNode
      id={id}
      data={data}
      icon="fob-watch"
      accentColor="#6b6b6b"
      extraContent={
        <span style={{ fontSize: '0.6875rem', color: 'var(--sapContent_LabelColor)' }}>
          {config.duration} {config.unit}
        </span>
      }
    />
  );
}
