import { Icon } from '@ui5/webcomponents-react';
import type { EngagementFlow, FlowNode, FlowEdge } from '@/types/flow';
import type { FlowNodeType, MessageChannel, SendMessageNodeConfig, DecisionNodeConfig, WaitNodeConfig } from '@/types/node';
import { CHANNEL_META } from '@/utils/channelMeta';
import './JouleFlowProposalCard.css';

interface Props {
  flow: EngagementFlow;
  onAccept: () => void;
  onRefine: () => void; // kept on the API for compatibility — now unused
}

const LOB_COLOR: Record<string, string> = {
  Sales: '#0057a3',
  Service: '#a45e00',
  Commerce: '#256f3a',
  Marketing: '#7800a3',
};

const NODE_ICONS: Record<FlowNodeType, string> = {
  trigger: 'activate',
  sendMessage: 'email',
  decision: 'split',
  wait: 'time-entry-request',
  aiAssistant: 'ai',
  performAction: 'action',
  end: 'stop',
};

const NODE_ACCENT: Record<FlowNodeType, string> = {
  trigger: '#0070f2',
  sendMessage: '#256f3a',
  decision: '#e76500',
  wait: '#5b738b',
  aiAssistant: '#7800a3',
  performAction: '#1a3e72',
  end: '#bb0000',
};

function distinctChannels(nodes: FlowNode[]): MessageChannel[] {
  const set = new Set<MessageChannel>();
  for (const n of nodes) {
    if (n.data?.type !== 'sendMessage') continue;
    const cfg = n.data.config as SendMessageNodeConfig;
    cfg?.enabledChannels?.forEach((c) => set.add(c));
  }
  return Array.from(set);
}

function describeBreakdown(nodes: FlowNode[]): string {
  const counts: Partial<Record<FlowNodeType, number>> = {};
  for (const n of nodes) {
    const t = n.data?.type as FlowNodeType | undefined;
    if (!t) continue;
    counts[t] = (counts[t] || 0) + 1;
  }
  const order: { type: FlowNodeType; singular: string; plural: string }[] = [
    { type: 'sendMessage', singular: 'message', plural: 'messages' },
    { type: 'decision', singular: 'decision', plural: 'decisions' },
    { type: 'wait', singular: 'wait', plural: 'waits' },
    { type: 'aiAssistant', singular: 'AI step', plural: 'AI steps' },
    { type: 'performAction', singular: 'action', plural: 'actions' },
  ];
  return order
    .filter((o) => counts[o.type])
    .map((o) => `${counts[o.type]} ${counts[o.type] === 1 ? o.singular : o.plural}`)
    .join(' · ');
}

/* ── Step ordering ───────────────────────────────────────────────────────── */

interface OrderedStep {
  node: FlowNode;
  branchLabel?: string;     // 'If Opened' / 'If Not Opened' for the first node of a branch
  indent: number;           // 0 = main spine, 1 = inside a branch
}

function orderSteps(nodes: FlowNode[], edges: FlowEdge[]): OrderedStep[] {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const outgoing = new Map<string, FlowEdge[]>();
  const incoming = new Map<string, number>();
  for (const e of edges) {
    const arr = outgoing.get(e.source) || [];
    arr.push(e);
    outgoing.set(e.source, arr);
    incoming.set(e.target, (incoming.get(e.target) || 0) + 1);
  }

  const root = nodes.find((n) => n.data?.type === 'trigger') ?? nodes[0];
  if (!root) return [];

  const result: OrderedStep[] = [];
  const visited = new Set<string>();

  const walk = (id: string, indent: number, branchLabel?: string) => {
    if (visited.has(id)) return;
    const node = nodeMap.get(id);
    if (!node) return;
    visited.add(id);
    result.push({ node, indent, branchLabel });

    const next = outgoing.get(id) || [];
    if (next.length === 0) return;

    if (node.data?.type === 'decision') {
      const cfg = node.data.config as DecisionNodeConfig;
      const yesEdge = next.find((e) => e.sourceHandle === 'yes') ?? next[0];
      const noEdge = next.find((e) => e.sourceHandle === 'no') ?? next[1];
      const yesLabel = (yesEdge?.data?.label as string | undefined) ?? cfg.yesLabel ?? 'Yes';
      const noLabel = (noEdge?.data?.label as string | undefined) ?? cfg.noLabel ?? 'No';
      if (yesEdge) walk(yesEdge.target, indent + 1, `If ${yesLabel}`);
      if (noEdge) walk(noEdge.target, indent + 1, `If ${noLabel}`);
      return;
    }

    // Single outgoing — continue spine.
    walk(next[0].target, indent);
  };

  walk(root.id, 0);
  // Pick up any orphan nodes (shouldn't happen in well-formed flows).
  for (const n of nodes) if (!visited.has(n.id)) result.push({ node: n, indent: 0 });
  return result;
}

/* ── Per-node compact label ──────────────────────────────────────────────── */

function nodeLabel(node: FlowNode): string {
  return node.data?.label || (node.data?.type ?? 'Step');
}

function nodeMeta(node: FlowNode): string | null {
  const t = node.data?.type;
  if (t === 'sendMessage') {
    const cfg = node.data.config as SendMessageNodeConfig;
    const ch = cfg?.enabledChannels ?? [];
    if (ch.length === 3) return 'Email · SMS · Push';
    return ch.map((c) => CHANNEL_META[c]?.label || c).join(' · ');
  }
  if (t === 'wait') {
    const cfg = node.data.config as WaitNodeConfig;
    return `${cfg.duration} ${cfg.unit}`;
  }
  return null;
}

export default function JouleFlowProposalCard({ flow, onAccept }: Props) {
  const channels = distinctChannels(flow.nodes);
  const breakdownLabel = describeBreakdown(flow.nodes);
  const audience = flow.estimatedAudience;
  const steps = orderSteps(flow.nodes, flow.edges);

  return (
    <div className="jouleProposalCard">
      <div className="jouleProposalHeader">
        <Icon name="business-objects-experience" className="jouleProposalIcon" />
        <div className="jouleProposalHeaderText">
          <div className="jouleProposalTitle">{flow.name}</div>
          <span className="jouleProposalLob" style={{ background: LOB_COLOR[flow.lob] || '#5d36ff' }}>
            {flow.lob}
          </span>
        </div>
      </div>

      <p className="jouleProposalDescription">{flow.description}</p>

      <div className="jouleProposalMeta">
        {breakdownLabel && (
          <div className="jouleProposalMetaRow">
            <Icon name="process" />
            <span>{breakdownLabel}</span>
          </div>
        )}

        {channels.length > 0 && (
          <div className="jouleProposalMetaRow">
            <Icon name="share-2" />
            <div className="jouleProposalChannels">
              {channels.map((ch) => {
                const meta = CHANNEL_META[ch];
                return (
                  <span
                    key={ch}
                    className="jouleProposalChannelBadge"
                    style={{
                      background: `color-mix(in srgb, ${meta.color} 14%, transparent)`,
                      color: meta.color,
                    }}
                  >
                    <Icon name={meta.icon} />
                    {meta.label}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {audience !== undefined && (
          <div className="jouleProposalMetaRow">
            <Icon name="group" />
            <span>
              <strong>{audience.toLocaleString()}</strong> estimated audience
            </span>
          </div>
        )}
      </div>

      {/* Step list — readable preview of the actual flow shape */}
      {steps.length > 0 && (
        <div className="jouleProposalSteps">
          <div className="jouleProposalStepsTitle">Steps</div>
          <ol className="jouleProposalStepsList">
            {steps.map(({ node, indent, branchLabel }) => {
              const t = (node.data?.type ?? 'sendMessage') as FlowNodeType;
              const accent = NODE_ACCENT[t];
              const meta = nodeMeta(node);
              return (
                <li
                  key={node.id}
                  className={`jouleProposalStep ${indent > 0 ? 'jouleProposalStep--branched' : ''}`}
                  style={{ ['--step-indent' as any]: indent }}
                >
                  {branchLabel && (
                    <span className="jouleProposalBranchLabel" style={{ color: accent }}>
                      {branchLabel}
                    </span>
                  )}
                  <span
                    className="jouleProposalStepIcon"
                    style={{ background: `color-mix(in srgb, ${accent} 14%, transparent)`, color: accent }}
                  >
                    <Icon name={NODE_ICONS[t]} />
                  </span>
                  <span className="jouleProposalStepBody">
                    <span className="jouleProposalStepLabel">{nodeLabel(node)}</span>
                    {meta && <span className="jouleProposalStepMeta">{meta}</span>}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      )}

      <div className="jouleProposalActions">
        <button className="jouleProposalAcceptBtn" onClick={onAccept}>
          <Icon name="edit" />
          Edit in canvas
        </button>
      </div>
    </div>
  );
}
