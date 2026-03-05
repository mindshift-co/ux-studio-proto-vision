import { Handle, Position } from '@xyflow/react';
import { Icon } from '@ui5/webcomponents-react';
import type { FlowNodeData } from '@/types/flow';
import { useFlowStore } from '@/store/flowStore';
import './BaseNode.css';

interface BaseNodeProps {
  id: string;
  data: FlowNodeData;
  icon: string;
  accentColor: string;
  showTarget?: boolean;
  showSource?: boolean;
  extraContent?: React.ReactNode;
}

export default function BaseNode({
  id,
  data,
  icon,
  accentColor,
  showTarget = true,
  showSource = true,
  extraContent,
}: BaseNodeProps) {
  const selectNode = useFlowStore((s) => s.selectNode);

  return (
    <div
      className="baseNode"
      style={{ '--node-accent': accentColor } as React.CSSProperties}
      onClick={() => selectNode(id)}
    >
      {showTarget && <Handle type="target" position={Position.Top} />}
      <div className="baseNodeContent">
        <div className="baseNodeIcon">
          <Icon name={icon} />
        </div>
        <div className="baseNodeText">
          <p className="baseNodeLabel">{data.label}</p>
          {data.subtitle && <p className="baseNodeSub">{data.subtitle}</p>}
          {extraContent}
        </div>
      </div>
      {showSource && <Handle type="source" position={Position.Bottom} />}
    </div>
  );
}
