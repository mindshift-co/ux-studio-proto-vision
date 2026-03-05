import { useState, useRef } from 'react';
import {
  BaseEdge,
  getBezierPath,
  EdgeLabelRenderer,
  type EdgeProps,
} from '@xyflow/react';
import { Popover, Icon } from '@ui5/webcomponents-react';
import type { FlowNodeType } from '@/types/node';
import { useFlowStore } from '@/store/flowStore';
import { createNode } from '@/utils/nodeFactory';
import './PlusEdge.css';

const insertOptions: { type: FlowNodeType; label: string; icon: string; color: string }[] = [
  { type: 'sendMessage', label: 'Send Message', icon: 'email', color: '#256f3a' },
  { type: 'decision', label: 'Decision', icon: 'decision', color: '#e76500' },
  { type: 'wait', label: 'Wait', icon: 'fob-watch', color: '#6b6b6b' },
  { type: 'aiAssistant', label: 'AI Assistant', icon: 'ai', color: '#7800a3' },
  { type: 'performAction', label: 'Perform Action', icon: 'action', color: '#1a3e72' },
];

export default function PlusEdge(props: EdgeProps) {
  const {
    id,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    style,
    data,
  } = props;

  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
  });

  const insertNodeOnEdge = useFlowStore((s) => s.insertNodeOnEdge);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const btnRef = useRef<HTMLDivElement>(null);

  const handleInsert = (type: FlowNodeType) => {
    const node = createNode(type, { x: labelX - 100, y: labelY - 20 });
    insertNodeOnEdge(id, node);
    setPopoverOpen(false);
  };

  return (
    <>
      <BaseEdge path={edgePath} style={style} />
      <EdgeLabelRenderer>
        <div
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            pointerEvents: 'all',
          }}
        >
          {(data as any)?.label && (
            <span
              style={{
                position: 'absolute',
                top: '-18px',
                left: '50%',
                transform: 'translateX(-50%)',
                fontSize: '0.625rem',
                fontWeight: 700,
                color: 'var(--sapContent_LabelColor)',
                whiteSpace: 'nowrap',
              }}
            >
              {String((data as any).label)}
            </span>
          )}
          <div
            ref={btnRef}
            className="plusEdgeButton"
            onClick={() => setPopoverOpen(true)}
          >
            +
          </div>
          {popoverOpen && btnRef.current && (
            <Popover
              open
              opener={btnRef.current}
              onClose={() => setPopoverOpen(false)}
              placement="Bottom"
              headerText="Insert Step"
            >
              <div className="insertPopover">
                {insertOptions.map((opt) => (
                  <div
                    key={opt.type}
                    className="insertOption"
                    onClick={() => handleInsert(opt.type)}
                  >
                    <div
                      className="insertOptionIcon"
                      style={{ background: `color-mix(in srgb, ${opt.color} 12%, transparent)` }}
                    >
                      <Icon name={opt.icon} style={{ color: opt.color }} />
                    </div>
                    {opt.label}
                  </div>
                ))}
              </div>
            </Popover>
          )}
        </div>
      </EdgeLabelRenderer>
    </>
  );
}
