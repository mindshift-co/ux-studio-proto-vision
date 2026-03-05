import type { FlowNodeData } from '@/types/flow';
import BaseNode from './BaseNode';

export default function EndNode({ id, data }: { id: string; data: FlowNodeData }) {
  return (
    <BaseNode
      id={id}
      data={data}
      icon="stop"
      accentColor="#bb0000"
      showSource={false}
    />
  );
}
