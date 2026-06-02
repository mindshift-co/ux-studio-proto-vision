import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  DynamicPage,
  DynamicPageHeader,
  DynamicPageTitle,
  Breadcrumbs,
  BreadcrumbsItem,
  Button,
  Toolbar,
  ToolbarButton,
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
import type { FlowNode, FlowEdge, WalkthroughScenario, WalkthroughStep, EngagementFlow } from '@/types/flow';
import type { FlowNodeType, DecisionNodeConfig } from '@/types/node';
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

/** Returns node IDs reachable from `startId` following edges, stopping at `stopId` (exclusive).
 *  Uses BFS to collect all nodes in topological order, respecting the stop boundary. */
function collectBranch(
  startId: string,
  stopId: string,
  nodeMap: Map<string, FlowNode>,
  edgeMap: Map<string, FlowEdge[]>,
  visited = new Set<string>(),
): string[] {
  const ids: string[] = [];
  // BFS in topological order
  const queue: string[] = [startId];
  const seen = new Set<string>(visited);
  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (!cur || cur === stopId || seen.has(cur)) continue;
    seen.add(cur);
    ids.push(cur);
    const outgoing = edgeMap.get(cur) ?? [];
    // Add yes edge first, then no edge, then any unlabelled edges — preserves visual order
    const yesEdge = outgoing.find((e) => e.sourceHandle === 'yes');
    const noEdge = outgoing.find((e) => e.sourceHandle === 'no');
    const others = outgoing.filter((e) => e.sourceHandle !== 'yes' && e.sourceHandle !== 'no');
    for (const e of [...others, ...(noEdge ? [noEdge] : []), ...(yesEdge ? [yesEdge] : [])]) {
      if (!seen.has(e.target) && e.target !== stopId) queue.push(e.target);
    }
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
  // Collect ALL nodes reachable from yesStart
  const yesReachable = new Set<string>();
  const yesQueue = [yesStart];
  const yesSeen = new Set<string>();
  while (yesQueue.length > 0) {
    const cur = yesQueue.shift()!;
    if (!cur || yesSeen.has(cur)) continue;
    yesSeen.add(cur);
    yesReachable.add(cur);
    for (const e of edgeMap.get(cur) ?? []) yesQueue.push(e.target);
  }

  // BFS from noStart; return first node also in yesReachable
  const noQueue = [noStart];
  const noSeen = new Set<string>();
  while (noQueue.length > 0) {
    const cur = noQueue.shift()!;
    if (!cur || noSeen.has(cur)) continue;
    noSeen.add(cur);
    if (yesReachable.has(cur)) return cur;
    for (const e of edgeMap.get(cur) ?? []) noQueue.push(e.target);
  }
  return null;
}

// ── Step rendering ─────────────────────────────────────────────────────────────

interface StepListProps {
  nodeIds: string[];
  nodeMap: Map<string, FlowNode>;
  edgeMap: Map<string, FlowEdge[]>;
  depth?: number;
  branchChoices: Record<string, 'yes' | 'no'>;
  onToggle: (decisionId: string, branch: 'yes' | 'no') => void;
}

function StepList({ nodeIds, nodeMap, edgeMap, depth = 0, branchChoices, onToggle }: StepListProps) {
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
      const yesEdge = outgoing.find((e: FlowEdge) => e.sourceHandle === 'yes');
      const noEdge = outgoing.find((e: FlowEdge) => e.sourceHandle === 'no');
      const yesStart = yesEdge?.target;
      const noStart = noEdge?.target;

      const config = node.data.config as DecisionNodeConfig;
      const yesLabel = yesEdge?.data?.label || config.yesLabel || 'Yes';
      const noLabel = noEdge?.data?.label || config.noLabel || 'No';

      const mergeId = yesStart && noStart
        ? findMergeNode(yesStart, noStart, nodeMap, edgeMap)
        : null;

      const chosen = branchChoices[id] ?? 'yes';
      const chosenStart = chosen === 'yes' ? yesStart : noStart;
      const chosenIds = chosenStart ? collectBranch(chosenStart, mergeId ?? '', nodeMap, edgeMap) : [];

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
          {/* Toggle pills */}
          <div className="stepDecisionToggle">
            <button
              className={`stepDecisionBtn stepDecisionBtn--yes${chosen === 'yes' ? ' active' : ''}`}
              onClick={() => onToggle(id, 'yes')}
            >
              {chosen === 'yes' && <span className="stepDecisionDot" />}
              {yesLabel}
            </button>
            <button
              className={`stepDecisionBtn stepDecisionBtn--no${chosen === 'no' ? ' active' : ''}`}
              onClick={() => onToggle(id, 'no')}
            >
              {chosen === 'no' && <span className="stepDecisionDot" />}
              {noLabel}
            </button>
          </div>
          {/* Inline branch — only the chosen path */}
          {chosenIds.length > 0 && (
            <div className={`stepBranchInline stepBranchInline--${chosen}`}>
              <StepList
                nodeIds={chosenIds}
                nodeMap={nodeMap}
                edgeMap={edgeMap}
                depth={depth + 1}
                branchChoices={branchChoices}
                onToggle={onToggle}
              />
            </div>
          )}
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

// ── Flow Steps wrapper (owns branchChoices state) ──────────────────────────────

interface FlowStepsProps {
  nodeIds: string[];
  nodeMap: Map<string, FlowNode>;
  edgeMap: Map<string, FlowEdge[]>;
}

function FlowSteps({ nodeIds, nodeMap, edgeMap }: FlowStepsProps) {
  const [branchChoices, setBranchChoices] = useState<Record<string, 'yes' | 'no'>>({});

  function handleToggle(decisionId: string, branch: 'yes' | 'no') {
    setBranchChoices((prev) => ({ ...prev, [decisionId]: branch }));
  }

  return (
    <StepList
      nodeIds={nodeIds}
      nodeMap={nodeMap}
      edgeMap={edgeMap}
      branchChoices={branchChoices}
      onToggle={handleToggle}
    />
  );
}

// ── Walkthrough component ───────────────────────────────────────────────────────

const nodeTypeColors: Partial<Record<FlowNodeType, string>> = {
  trigger: '#0057a3',
  sendMessage: '#0070f2',
  decision: '#a45e00',
  wait: '#5c5c5c',
  aiAssistant: '#7800a3',
  performAction: '#256f3a',
  end: '#bb0000',
};

interface WalkthroughProps {
  scenarios: WalkthroughScenario[];
  nodeMap: Map<string, FlowNode>;
}

function Walkthrough({ scenarios, nodeMap }: WalkthroughProps) {
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);
  const [stepIndex, setStepIndex] = useState(0);

  const activeScenario = scenarios.find((s) => s.id === activeScenarioId);
  const currentStep: WalkthroughStep | undefined = activeScenario?.steps[stepIndex];
  const currentNode = currentStep ? nodeMap.get(currentStep.nodeIds[0]) : null;

  function startScenario(id: string) {
    setActiveScenarioId(id);
    setStepIndex(0);
  }

  function exitScenario() {
    setActiveScenarioId(null);
    setStepIndex(0);
  }

  if (!activeScenario) {
    // ── Scenario selector: 2 large cards ──────────────────────────────
    return (
      <div className="wtScenarios">
        {scenarios.map((s) => (
          <div key={s.id} className="wtScenarioCard" style={{ '--wt-accent': s.steps[0]?.systemColor ?? '#5c5c5c' } as React.CSSProperties}>
            <div className="wtScenarioTop">
              <div className="wtScenarioTitle">{s.title}</div>
              <span className="wtDurationBadge">{s.duration}</span>
            </div>
            <p className="wtDescription">{s.subtitle}</p>
            <div className="wtScenarioFooter">
              <span className="wtStepCount">{s.steps.length} steps</span>
              <Button design="Emphasized" onClick={() => startScenario(s.id)}>
                Start Walkthrough
              </Button>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // ── Step player ────────────────────────────────────────────────────────
  const total = activeScenario.steps.length;
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === total - 1;
  const accentColor = currentStep?.systemColor ?? '#5c5c5c';

  return (
    <div className="wtPlayer">
      {/* Header row */}
      <div className="wtPlayerStepHeader">
        <button className="wtBackBtn" onClick={exitScenario}>
          <Icon name="navigation-left-arrow" style={{ fontSize: '0.75rem' }} />
          All scenarios
        </button>
        <span className="wtScenarioTitle--active">{activeScenario.title}</span>
        <span className="wtStepCounter">Step {stepIndex + 1} of {total}</span>
      </div>

      {/* Step card */}
      {currentStep && (
        <div className="wtStepCard" style={{ '--wt-step-accent': accentColor } as React.CSSProperties}>
          {/* Actor + system row */}
          <div className="wtStepActorRow">
            <div className="wtAvatar" style={{ background: accentColor }}>
              {currentStep.actorAvatar === '✦' ? '✦' : currentStep.actorAvatar}
            </div>
            <div className="wtStepActorInfo">
              <div className="wtActorName">{currentStep.actor}</div>
            </div>
            <div className="wtSystemBadge" style={{ background: `${accentColor}18`, color: accentColor, borderColor: `${accentColor}40` }}>
              {currentStep.actorSystem}
            </div>
          </div>

          {/* Node identity row */}
          {currentNode && (
            <div className="wtStepNodeRow">
              <div className="wtStepIcon" style={{ background: `${nodeTypeColors[currentNode.data.type as FlowNodeType] ?? '#5c5c5c'}18`, borderColor: nodeTypeColors[currentNode.data.type as FlowNodeType] ?? '#5c5c5c' }}>
                <Icon name={NODE_ICONS[currentNode.data.type as FlowNodeType] ?? 'action'} style={{ color: nodeTypeColors[currentNode.data.type as FlowNodeType] ?? '#5c5c5c', fontSize: '1.125rem' }} />
              </div>
              <div className="wtStepMeta">
                <div className="wtStepLabel">{currentNode.data.label}</div>
                {currentStep.nodeIds.length > 1 && (
                  <div className="wtStepSubtitle">+ {currentStep.nodeIds.length - 1} more node{currentStep.nodeIds.length > 2 ? 's' : ''} in this step</div>
                )}
              </div>
              <span className={`stepBadge stepBadge--${currentNode.data.type}`}>{NODE_TYPE_LABELS[currentNode.data.type as FlowNodeType]}</span>
            </div>
          )}

          {/* Narrative */}
          <p className="wtNarrative">{currentStep.narrative}</p>
        </div>
      )}

      {/* Progress dots + nav */}
      <div className="wtPlayerFooter">
        <div className="wtProgressDots">
          {activeScenario.steps.map((_, i) => (
            <button
              key={i}
              className={`wtDot${i === stepIndex ? ' wtDot--current' : i < stepIndex ? ' wtDot--done' : ''}`}
              style={i === stepIndex ? { background: accentColor } : i < stepIndex ? { background: `${accentColor}80` } : {}}
              onClick={() => setStepIndex(i)}
              aria-label={`Step ${i + 1}`}
            />
          ))}
        </div>
        <div className="wtPlayerNav">
          <Button design="Default" icon="navigation-left-arrow" disabled={isFirst} onClick={() => setStepIndex(stepIndex - 1)}>
            Prev
          </Button>
          <Button design={isLast ? 'Emphasized' : 'Emphasized'} onClick={() => isLast ? exitScenario() : setStepIndex(stepIndex + 1)}>
            {isLast ? 'Done' : 'Next'}
          </Button>
        </div>
      </div>
    </div>
  );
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

  // Build lookup maps for tree walk (exclude back-edges to avoid infinite loops)
  const nodeMap = new Map<string, FlowNode>(flow.nodes.map((n) => [n.id, n]));
  const edgeMap = new Map<string, FlowEdge[]>();
  for (const edge of flow.edges) {
    if ((edge.data as any)?.backEdge) continue;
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
        const yesEdge = decEdges.find((e: FlowEdge) => e.sourceHandle === 'yes');
        const noEdge = decEdges.find((e: FlowEdge) => e.sourceHandle === 'no');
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

  // Status-aware actions — primary goes in actionsBar (Toolbar), secondary in navigationBar
  const isPaused = flow.status === 'paused';
  const isActive = flow.status === 'active';
  const isDraft = flow.status === 'draft';
  const isCompleted = flow.status === 'completed';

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
          heading={
            <h1 className="flowDynHeading">{flow.name}</h1>
          }
          snappedHeading={
            <h1 className="flowDynHeading flowDynHeading--snapped">{flow.name}</h1>
          }
          subheading={
            <span className="flowDynSubheader">
              <span className={`lobDot lob${flow.lob}`} />
              {flow.lob}
              <span className="flowDynDivider">·</span>
              Last modified {flow.lastModified}
            </span>
          }
          actionsBar={
            <Toolbar>
              {/* Primary action */}
              {(isDraft || isPaused) && (
                <ToolbarButton
                  design="Emphasized"
                  icon={isDraft ? 'edit' : 'play'}
                  text={isDraft ? 'Edit' : 'Resume'}
                  onClick={() => isDraft ? navigate(`/flows/${id}/edit`) : updateFlowStatus(flow.id, 'active')}
                />
              )}
              {isCompleted && (
                <ToolbarButton design="Emphasized" icon="duplicate" text="Duplicate" />
              )}
              {isActive && (
                <ToolbarButton
                  design="Emphasized"
                  icon="simulate"
                  text="Simulate"
                  onClick={() => navigate(`/flows/${id}/simulate`)}
                />
              )}
              {/* Secondary actions */}
              {!isDraft && (
                <ToolbarButton design="Default" icon="edit" text="Edit" onClick={() => navigate(`/flows/${id}/edit`)} />
              )}
              {isDraft && (
                <ToolbarButton design="Default" icon="simulate" text="Simulate" onClick={() => navigate(`/flows/${id}/simulate`)} />
              )}
              {isDraft && (
                <ToolbarButton design="Positive" icon="activate" text="Activate" onClick={() => navigate(`/flows/${id}/activate`)} />
              )}
              {isActive && (
                <ToolbarButton design="Default" icon="pause" text="Pause" onClick={() => updateFlowStatus(flow.id, 'paused')} />
              )}
              {(isPaused || isCompleted) && !isDraft && (
                <ToolbarButton design="Default" icon="duplicate" text="Duplicate" />
              )}
              {(isActive || isCompleted) && (
                <ToolbarButton design="Default" icon="bar-chart" text="Analytics" onClick={() => navigate('/analytics')} />
              )}
            </Toolbar>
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
              <div className="flowMetaList">
                <div className="flowMetaRow flowMetaRow--description">
                  <span className="flowMetaKey">Description</span>
                  <span className="flowMetaVal flowMetaVal--description">{flow.description}</span>
                </div>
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
                    <button
                      className="statusDropdownBtn"
                      onClick={(e) => {
                        e.preventDefault();
                        const next: Record<string, EngagementFlow['status']> = {
                          draft: 'active',
                          active: 'paused',
                          paused: 'active',
                          completed: 'draft',
                          archived: 'draft',
                        };
                        updateFlowStatus(flow.id, next[flow.status] ?? 'draft');
                      }}
                      title="Click to change status"
                    >
                      <ObjectStatus state={STATUS_STATE[flow.status] ?? 'None'} showDefaultIcon>
                        {flow.status.charAt(0).toUpperCase() + flow.status.slice(1)}
                      </ObjectStatus>
                      <Icon name="slim-arrow-down" style={{ fontSize: '0.625rem', color: 'var(--sapContent_LabelColor)' }} />
                    </button>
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
              <FlowSteps nodeIds={topLevelIds} nodeMap={nodeMap} edgeMap={edgeMap} />
            </div>
          )}
        </Card>
      </div>
    </DynamicPage>
  );
}
