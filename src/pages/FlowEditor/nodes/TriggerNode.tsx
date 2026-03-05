import type { FlowNodeData } from '@/types/flow';
import BaseNode from './BaseNode';

export default function TriggerNode({ id, data }: { id: string; data: FlowNodeData }) {
  return (
    <BaseNode
      id={id}
      data={data}
      icon="initiative"
      accentColor="#0070f2"
      showTarget={false}
    />
  );
}
