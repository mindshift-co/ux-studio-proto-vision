import { Icon } from '@ui5/webcomponents-react';
import { useSimulationStore } from '@/store/simulationStore';
import type { FlowNode } from '@/types/flow';
import type { WaitNodeConfig } from '@/types/node';
import MessagePreviewPane from './MessagePreviewPane';
import './StepExplanationCard.css';

const typeIcons: Record<string, { icon: string; color: string; label: string }> = {
  trigger: { icon: 'initiative', color: '#0070f2', label: 'Trigger' },
  sendMessage: { icon: 'email', color: '#256f3a', label: 'Send Message' },
  wait: { icon: 'fob-watch', color: '#6b6b6b', label: 'Wait' },
  decision: { icon: 'decision', color: '#e76500', label: 'Decision' },
  aiAssistant: { icon: 'ai', color: '#7800a3', label: 'AI Assistant' },
  performAction: { icon: 'action', color: '#1a3e72', label: 'Perform Action' },
  end: { icon: 'stop', color: '#bb0000', label: 'End' },
};

export default function StepExplanationCard() {
  const stepExplanation = useSimulationStore((s) => s.stepExplanation);
  const nodes = useSimulationStore((s) => s.nodes);

  if (!stepExplanation) return null;

  const meta = typeIcons[stepExplanation.type] || typeIcons.trigger;
  const node = nodes.find((n) => n.id === stepExplanation.nodeId);

  return (
    <div className="stepCard">
      <div className="stepCardHeader">
        <div
          className="stepTypeIcon"
          style={{ background: `color-mix(in srgb, ${meta.color} 12%, transparent)` }}
        >
          <Icon name={meta.icon} style={{ color: meta.color, fontSize: '1rem' }} />
        </div>
        <div>
          <div className="stepCardTitle">{stepExplanation.title}</div>
          <div className="stepCardType">{meta.label}</div>
        </div>
      </div>
      <div className="stepCardBody">
        <div className="stepDescription">{stepExplanation.description}</div>

        {/* Decision branch display */}
        {stepExplanation.branch && (
          <div className={`decisionBranch ${stepExplanation.branch.taken}`}>
            <span className="branchLabel">{stepExplanation.branch.label}</span>
            <span className="branchReason">{stepExplanation.branch.reason}</span>
          </div>
        )}

        {/* Wait visual */}
        {stepExplanation.type === 'wait' && node && (
          <div className="waitVisual">
            <div className="waitClock">
              <Icon name="fob-watch" style={{ fontSize: '1.5rem', color: '#6b6b6b' }} />
            </div>
            <div>
              <strong>{(node.data.config as WaitNodeConfig).duration} {(node.data.config as WaitNodeConfig).unit}</strong>
              <div style={{ fontSize: '0.75rem', color: 'var(--sapContent_LabelColor)' }}>
                before proceeding
              </div>
            </div>
          </div>
        )}

        {/* Message preview */}
        {stepExplanation.type === 'sendMessage' && node && (
          <MessagePreviewPane node={node} />
        )}

        {/* End visual */}
        {stepExplanation.type === 'end' && (
          <div className="endVisual">
            <div className="endCheckmark">
              <Icon name="message-success" style={{ fontSize: '2rem', color: '#256f3a' }} />
            </div>
            <div className="endPrompt">
              Click "Mark as Validated" below to confirm this path.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
