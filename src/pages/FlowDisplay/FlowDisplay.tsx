import { useParams, useNavigate } from 'react-router-dom';
import {
  DynamicPage,
  DynamicPageHeader,
  DynamicPageTitle,
  Breadcrumbs,
  BreadcrumbsItem,
  Button,
  Card,
  CardHeader,
  Icon,
  ObjectStatus,
} from '@ui5/webcomponents-react';
import '@ui5/webcomponents-icons/dist/activate.js';
import '@ui5/webcomponents-icons/dist/email.js';
import '@ui5/webcomponents-icons/dist/split.js';
import '@ui5/webcomponents-icons/dist/time-entry-request.js';
import '@ui5/webcomponents-icons/dist/ai.js';
import '@ui5/webcomponents-icons/dist/action.js';
import '@ui5/webcomponents-icons/dist/stop.js';
import '@ui5/webcomponents-icons/dist/duplicate.js';
import '@ui5/webcomponents-icons/dist/bar-chart.js';
import '@ui5/webcomponents-icons/dist/simulate.js';
import '@ui5/webcomponents-icons/dist/pause.js';
import '@ui5/webcomponents-icons/dist/play.js';
import { useAppStore } from '@/store/appStore';
import type { FlowNode, FlowEdge } from '@/types/flow';
import type { FlowNodeType } from '@/types/node';
import './FlowDisplay.css';

// ── Icon mapping ──────────────────────────────────────────────────────────────
const NODE_ICONS: Record<FlowNodeType, string> = {
  trigger: 'activate',
  sendMessage: 'email',
  decision: 'split',
  wait: 'time-entry-request',
  aiAssistant: 'ai',
  performAction: 'action',
  end: 'stop',
};

const NODE_TYPE_LABELS: Record<FlowNodeType, string> = {
  trigger: 'Trigger',
  sendMessage: 'Message',
  decision: 'Decision',
  wait: 'Wait',
  aiAssistant: 'AI',
  performAction: 'Action',
  end: 'End',
};

// ── Status helpers ─────────────────────────────────────────────────────────────
const STATUS_STATE: Record<string, 'Positive' | 'Critical' | 'None' | 'Information'> = {
  active: 'Positive',
  paused: 'Critical',
  draft: 'None',
  completed: 'Information',
};

// ── Tree-walk helpers ─────────────────────────────────────────────────────────

/** Returns node IDs reachable from `startId` following edges, stopping at `stopId` (exclusive). */
function collectBranch(
  startId: string,
  stopId: string,
  nodeMap: Map<string, FlowNode>,
  edgeMap: Map<string, FlowEdge[]>,
  visited = new Set<string>(),
): string[] {
  const ids: string[] = [];
  let current = startId;
  while (current && current !== stopId && !visited.has(current)) {
    visited.add(current);
    ids.push(current);
    const outgoing = edgeMap.get(current) ?? [];
    if (outgoing.length === 0) break;
    // Follow the first outgoing edge (linear or single path within a branch)
    current = outgoing[0].target;
  }
  return ids;
}

/** Find the first common successor of two nodes (the merge point after a decision). */
function findMergeNode(
  yesStart: string,
  noStart: string,
  nodeMap: Map<string, FlowNode>,
  edgeMap: Map<string, FlowEdge[]>,
): string | null {
  const yesReachable = new Set<string>();
  let cur: string | null = yesStart;
  const maxSteps = nodeMap.size + 1;
  let steps = 0;
  while (cur && steps < maxSteps) {
    yesReachable.add(cur);
    const next: string | null = edgeMap.get(cur)?.[0]?.target ?? null;
    cur = next;
    steps++;
  }

  cur = noStart;
  steps = 0;
  while (cur && steps < maxSteps) {
    if (yesReachable.has(cur)) return cur;
    const next: string | null = edgeMap.get(cur)?.[0]?.target ?? null;
    cur = next;
    steps++;
  }
  return null;
}

// ── Step rendering ─────────────────────────────────────────────────────────────

interface StepListProps {
  nodeIds: string[];
  nodeMap: Map<string, FlowNode>;
  edgeMap: Map<string, FlowEdge[]>;
  depth?: number;
}

function StepList({ nodeIds, nodeMap, edgeMap, depth = 0 }: StepListProps) {
  const items: React.ReactNode[] = [];
  let i = 0;

  while (i < nodeIds.length) {
    const id = nodeIds[i];
    const node = nodeMap.get(id);
    if (!node) { i++; continue; }

    const nodeType = node.data.type as FlowNodeType;
    const isEnd = nodeType === 'end';
    const isDecision = nodeType === 'decision';
    const icon = NODE_ICONS[nodeType];
    const typeLabel = NODE_TYPE_LABELS[nodeType];

    if (isDecision) {
      const outgoing: FlowEdge[] = edgeMap.get(id) ?? [];
      const yesEdge = outgoing.find((e: FlowEdge) => e.sourceHandle === 'yes' || e.data?.label === 'Yes');
      const noEdge = outgoing.find((e: FlowEdge) => e.sourceHandle === 'no' || e.data?.label === 'No');
      const yesStart = yesEdge?.target;
      const noStart = noEdge?.target;

      const mergeId = yesStart && noStart
        ? findMergeNode(yesStart, noStart, nodeMap, edgeMap)
        : null;

      const yesIds = yesStart ? collectBranch(yesStart, mergeId ?? '', nodeMap, edgeMap) : [];
      const noIds = noStart ? collectBranch(noStart, mergeId ?? '', nodeMap, edgeMap) : [];

      items.push(
        <div key={id} className="stepItem">
          <div className="stepConnector" />
          <div className="stepRow">
            <div className={`stepIconWrap stepIcon--${nodeType}`}>
              <Icon name={icon} className="stepIcon" />
            </div>
            <div className="stepContent">
              <span className="stepLabel">{node.data.label}</span>
              {node.data.subtitle && <span className="stepSubtitle">{node.data.subtitle}</span>}
            </div>
            <span className={`stepBadge stepBadge--${nodeType}`}>{typeLabel}</span>
          </div>
          <div className="stepBranches">
            <div className="stepBranch stepBranch--yes">
              <div className="stepBranchLabel">
                <span className="stepBranchTag stepBranchTag--yes">Yes</span>
              </div>
              {yesIds.length > 0
                ? <StepList nodeIds={yesIds} nodeMap={nodeMap} edgeMap={edgeMap} depth={depth + 1} />
                : <div className="stepBranchEmpty">—</div>
              }
            </div>
            <div className="stepBranch stepBranch--no">
              <div className="stepBranchLabel">
                <span className="stepBranchTag stepBranchTag--no">No</span>
              </div>
              {noIds.length > 0
                ? <StepList nodeIds={noIds} nodeMap={nodeMap} edgeMap={edgeMap} depth={depth + 1} />
                : <div className="stepBranchEmpty">—</div>
              }
            </div>
          </div>
        </div>
      );

      // Skip to merge node
      if (mergeId) {
        const mergeIdx = nodeIds.indexOf(mergeId, i + 1);
        i = mergeIdx >= 0 ? mergeIdx : nodeIds.length;
      } else {
        i = nodeIds.length;
      }
    } else {
      items.push(
        <div key={id} className={`stepItem${isEnd ? ' stepItem--end' : ''}`}>
          {!isEnd && <div className="stepConnector" />}
          <div className="stepRow">
            <div className={`stepIconWrap stepIcon--${nodeType}`}>
              <Icon name={icon} className="stepIcon" />
            </div>
            <div className="stepContent">
              <span className="stepLabel">{node.data.label}</span>
              {node.data.subtitle && <span className="stepSubtitle">{node.data.subtitle}</span>}
            </div>
            <span className={`stepBadge stepBadge--${nodeType}`}>{typeLabel}</span>
          </div>
        </div>
      );
      i++;
    }
  }

  return <div className={`stepList${depth > 0 ? ' stepList--nested' : ''}`}>{items}</div>;
}

// ── Main component ─────────────────────────────────────────────────────────────

export default function FlowDisplay() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { flows, updateFlowStatus } = useAppStore();
  const flow = flows.find((f) => f.id === id);

  if (!flow) {
    return (
      <div className="flowDisplayNotFound">
        <p>Flow not found.</p>
        <Button onClick={() => navigate('/flows')}>Back to Flows</Button>
      </div>
    );
  }

  // Build lookup maps for tree walk
  const nodeMap = new Map<string, FlowNode>(flow.nodes.map((n) => [n.id, n]));
  const edgeMap = new Map<string, FlowEdge[]>();
  for (const edge of flow.edges) {
    if (!edgeMap.has(edge.source)) edgeMap.set(edge.source, []);
    edgeMap.get(edge.source)!.push(edge);
  }

  // Find root (trigger node or first node with no incoming edges)
  const allTargets = new Set(flow.edges.map((e) => e.target));
  const rootNode = flow.nodes.find((n) => !allTargets.has(n.id));

  // Walk the linear top-level path
  const topLevelIds: string[] = [];
  if (rootNode) {
    let cur: string | null = rootNode.id;
    const visited = new Set<string>();
    while (cur && !visited.has(cur)) {
      visited.add(cur);
      topLevelIds.push(cur);
      const outgoing: FlowEdge[] = edgeMap.get(cur) ?? [];
      // At decision nodes stop here — StepList will recurse into branches
      if ((nodeMap.get(cur)?.data.type as FlowNodeType) === 'decision') {
        // Find merge node and continue from there after the decision block
        const decEdges = outgoing;
        const yesEdge = decEdges.find((e: FlowEdge) => e.sourceHandle === 'yes' || e.data?.label === 'Yes');
        const noEdge = decEdges.find((e: FlowEdge) => e.sourceHandle === 'no' || e.data?.label === 'No');
        if (yesEdge && noEdge) {
          const mergeId = findMergeNode(yesEdge.target, noEdge.target, nodeMap, edgeMap);
          if (mergeId) {
            cur = mergeId;
            continue;
          }
        }
        break;
      }
      cur = outgoing[0]?.target ?? null;
    }
  }

  // Status-aware actions
  const isPaused = flow.status === 'paused';
  const isActive = flow.status === 'active';
  const isDraft = flow.status === 'draft';
  const isCompleted = flow.status === 'completed';

  const primaryAction = isDraft || isPaused ? (
    <Button
      design="Emphasized"
      icon={isDraft ? 'edit' : 'play'}
      onClick={() => isDraft ? navigate(`/flows/${id}/edit`) : updateFlowStatus(flow.id, 'active')}
    >
      {isDraft ? 'Edit' : 'Resume'}
    </Button>
  ) : isCompleted ? (
    <Button design="Emphasized" icon="duplicate">Duplicate</Button>
  ) : (
    <Button design="Emphasized" icon="simulate" onClick={() => navigate(`/flows/${id}/simulate`)}>
      Simulate
    </Button>
  );

  const secondaryActions = (
    <>
      {!isDraft && <Button design="Default" icon="edit" onClick={() => navigate(`/flows/${id}/edit`)}>Edit</Button>}
      {isDraft && <Button design="Default" icon="simulate" onClick={() => navigate(`/flows/${id}/simulate`)}>Simulate</Button>}
      {isDraft && <Button design="Positive" icon="activate" onClick={() => navigate(`/flows/${id}/activate`)}>Activate</Button>}
      {isActive && <Button design="Default" icon="pause" onClick={() => updateFlowStatus(flow.id, 'paused')}>Pause</Button>}
      {(isPaused || isCompleted) && <Button design="Default" icon="duplicate">Duplicate</Button>}
      {(isActive || isCompleted) && <Button design="Default" icon="bar-chart" onClick={() => navigate('/analytics')}>Analytics</Button>}
    </>
  );

  const fmt = (n?: number) => n != null ? n.toLocaleString() : '—';
  const fmtPct = (n?: number) => n != null ? `${n}%` : '—';

  return (
    <DynamicPage
      className="flowDynamicPage"
      titleArea={
        <DynamicPageTitle
          breadcrumbs={
            <Breadcrumbs>
              <BreadcrumbsItem onClick={() => navigate('/')}>Dashboard</BreadcrumbsItem>
              <BreadcrumbsItem onClick={() => navigate('/flows')}>Flows</BreadcrumbsItem>
              <BreadcrumbsItem>{flow.name}</BreadcrumbsItem>
            </Breadcrumbs>
          }
          heading={<span>{flow.name}</span>}
          subheading={
            <span className="flowDynSubheader">
              <span className={`lobDot lob${flow.lob}`} />
              {flow.lob}
              <span className="flowDynDivider">·</span>
              Last modified {flow.lastModified}
            </span>
          }
          actionsBar={
            <div className="flowDynActions">
              {primaryAction}
              {secondaryActions}
            </div>
          }
        />
      }
      headerArea={
        <DynamicPageHeader>
          <div className="flowKpiRow">
            <div className="flowKpiTile">
              <span className="flowKpiValue">{fmt(flow.messagesSent)}</span>
              <span className="flowKpiLabel">Messages Sent</span>
            </div>
            <div className="flowKpiDivider" />
            <div className="flowKpiTile">
              <span className="flowKpiValue">{fmt(flow.estimatedAudience)}</span>
              <span className="flowKpiLabel">Estimated Audience</span>
            </div>
            <div className="flowKpiDivider" />
            <div className="flowKpiTile">
              <span className="flowKpiValue">{flow.nodes.length || '—'}</span>
              <span className="flowKpiLabel">Steps</span>
            </div>
            <div className="flowKpiDivider" />
            <div className="flowKpiTile">
              <ObjectStatus state={STATUS_STATE[flow.status] ?? 'None'} showDefaultIcon>
                {flow.status.charAt(0).toUpperCase() + flow.status.slice(1)}
              </ObjectStatus>
              <span className="flowKpiLabel">Status</span>
            </div>
          </div>
        </DynamicPageHeader>
      }
    >
      {/* ── Details + Performance ──────────────────────────────────── */}
      <div className="flowDisplayContent">
        <div className="flowDetailsGrid">
          <Card header={<CardHeader titleText="About" />} className="flowAboutCard">
            <div className="flowAboutBody">
              <p className="flowDescription">{flow.description}</p>
              <div className="flowMetaList">
                <div className="flowMetaRow">
                  <span className="flowMetaKey">Created</span>
                  <span className="flowMetaVal">{flow.createdAt}</span>
                </div>
                <div className="flowMetaRow">
                  <span className="flowMetaKey">Line of Business</span>
                  <span className="flowMetaVal">
                    <span className={`lobDot lob${flow.lob}`} />{flow.lob}
                  </span>
                </div>
                <div className="flowMetaRow">
                  <span className="flowMetaKey">Status</span>
                  <span className="flowMetaVal">
                    <ObjectStatus state={STATUS_STATE[flow.status] ?? 'None'} showDefaultIcon>
                      {flow.status.charAt(0).toUpperCase() + flow.status.slice(1)}
                    </ObjectStatus>
                  </span>
                </div>
              </div>
            </div>
          </Card>

          <Card header={<CardHeader titleText="Performance" />} className="flowPerfCard">
            <div className="flowPerfBody">
              {[
                { label: 'Messages Sent', value: fmt(flow.messagesSent) },
                { label: 'Estimated Audience', value: fmt(flow.estimatedAudience) },
                { label: 'Open Rate', value: fmtPct(flow.openRate) },
                { label: 'Click Rate', value: fmtPct(flow.clickRate) },
                { label: 'Conversion Rate', value: fmtPct(flow.conversionRate) },
              ].map(({ label, value }) => (
                <div key={label} className="flowPerfRow">
                  <span className="flowPerfLabel">{label}</span>
                  <span className="flowPerfValue">{value}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* ── Flow Steps ────────────────────────────────────────────── */}
        <Card header={<CardHeader titleText="Flow Steps" />} className="flowStepsCard">
          {topLevelIds.length === 0 ? (
            <div className="flowStepsEmpty">
              <Icon name="workflow-tasks" className="flowStepsEmptyIcon" />
              <p className="flowStepsEmptyTitle">No steps yet</p>
              <p className="flowStepsEmptyHint">Click <strong>Edit</strong> to build your flow in the visual editor.</p>
            </div>
          ) : (
            <div className="flowStepsBody">
              <StepList nodeIds={topLevelIds} nodeMap={nodeMap} edgeMap={edgeMap} />
            </div>
          )}
        </Card>
      </div>
    </DynamicPage>
  );
}
