import { Handle, Position } from '@xyflow/react';
import { Icon } from '@ui5/webcomponents-react';
import type { FlowNodeData } from '@/types/flow';
import type { DecisionNodeConfig } from '@/types/node';
import { useFlowStore } from '@/store/flowStore';
import './BaseNode.css';

export default function DecisionNode({ id, data }: { id: string; data: FlowNodeData }) {
  const selectNode = useFlowStore((s) => s.selectNode);
  const config = data.config as DecisionNodeConfig;

  return (
    <div
      className="baseNode"
      style={{ '--node-accent': '#e76500' } as React.CSSProperties}
      onClick={() => selectNode(id)}
    >
      <Handle type="target" position={Position.Top} />
      <div className="baseNodeContent">
        <div className="baseNodeIcon" style={{ transform: 'rotate(45deg)', borderRadius: '4px' }}>
          <Icon name="decision" style={{ transform: 'rotate(-45deg)' }} />
        </div>
        <div className="baseNodeText">
          <p className="baseNodeLabel">{data.label}</p>
          {data.subtitle && <p className="baseNodeSub">{data.subtitle}</p>}
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} id="yes" style={{ left: '30%' }} />
      <Handle type="source" position={Position.Bottom} id="no" style={{ left: '70%' }} />
      <span className="handleLabel handleLabelYes" style={{ left: 'calc(30% - 6px)' }}>
        {config.yesLabel || 'Yes'}
      </span>
      <span className="handleLabel handleLabelNo" style={{ left: 'calc(70% - 6px)' }}>
        {config.noLabel || 'No'}
      </span>
    </div>
  );
}
