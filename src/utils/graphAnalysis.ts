import type { FlowNode, FlowEdge } from '@/types/flow';
import type { FlowPath, TestPersona, BranchChoice } from '@/types/simulation';
import type {
  DecisionNodeConfig,
  SendMessageNodeConfig,
  TriggerNodeConfig,
  MessageChannel,
} from '@/types/node';

/* ── Path discovery (DFS) ───────────────────────────────── */

export function discoverPaths(nodes: FlowNode[], edges: FlowEdge[]): FlowPath[] {
  const trigger = nodes.find((n) => n.data.type === 'trigger');
  if (!trigger) return [];

  // Exclude back-edges to prevent infinite loops on cycle edges
  const forwardEdges = edges.filter((e) => !(e.data as any)?.backEdge);

  const edgesBySource = new Map<string, FlowEdge[]>();
  for (const edge of forwardEdges) {
    const list = edgesBySource.get(edge.source) || [];
    list.push(edge);
    edgesBySource.set(edge.source, list);
  }

  const paths: FlowPath[] = [];
  const endType = 'end';

  function dfs(
    nodeId: string,
    pathNodes: string[],
    pathEdges: string[],
    choices: BranchChoice[],
    visited: Set<string>,
  ) {
    if (visited.has(nodeId)) return; // cycle guard
    visited.add(nodeId);
    pathNodes.push(nodeId);
    const node = nodes.find((n) => n.id === nodeId);

    // If end node or no outgoing edges, finalize path
    const outEdges = edgesBySource.get(nodeId) || [];
    if (node?.data.type === endType || outEdges.length === 0) {
      paths.push({
        id: `path-${paths.length + 1}`,
        nodeIds: [...pathNodes],
        edgeIds: [...pathEdges],
        branchChoices: [...choices],
      });
      return;
    }

    // Decision node: fork into yes/no branches
    if (node?.data.type === 'decision') {
      const config = node.data.config as DecisionNodeConfig;
      const yesEdge = outEdges.find((e) => e.sourceHandle === 'yes');
      const noEdge = outEdges.find((e) => e.sourceHandle === 'no');

      if (yesEdge) {
        dfs(
          yesEdge.target,
          [...pathNodes],
          [...pathEdges, yesEdge.id],
          [...choices, {
            decisionNodeId: nodeId,
            branch: 'yes',
            label: config.yesLabel || 'Yes',
            reason: `Condition "${config.condition}" is true`,
          }],
          new Set(visited),
        );
      }
      if (noEdge) {
        dfs(
          noEdge.target,
          [...pathNodes],
          [...pathEdges, noEdge.id],
          [...choices, {
            decisionNodeId: nodeId,
            branch: 'no',
            label: config.noLabel || 'No',
            reason: `Condition "${config.condition}" is false`,
          }],
          new Set(visited),
        );
      }
      return;
    }

    // Normal node: follow single outgoing edge
    for (const edge of outEdges) {
      dfs(
        edge.target,
        [...pathNodes],
        [...pathEdges, edge.id],
        [...choices],
        new Set(visited),
      );
    }
  }

  dfs(trigger.id, [], [], [], new Set());

  // Exclude internal rejection/fallback paths that aren't meaningful simulation scenarios
  // (e.g. the "Brief Declined" dead-end when Sarah rejects the initial request)
  const excludedEndNodes = new Set(['afo-end-2']);
  return paths.filter((p) => !p.nodeIds.some((id) => excludedEndNodes.has(id)));
}

/* ── Persona generation (deterministic) ─────────────────── */

interface PersonaProfile {
  name: string;
  description: string;
  avatar: string;
  preferredChannel: MessageChannel;
}

const personaProfiles: PersonaProfile[] = [
  { name: 'Ryan — Field Sales Representative', description: 'Mobile-first sales rep. Reads everything on his phone between client visits. Prefers email for actionable info, but checks push for urgent updates.', avatar: 'TR', preferredChannel: 'email' },
  { name: 'Richard — Marketing Manager', description: 'Always at his desk reviewing campaigns. Lives in email but pays close attention to push notifications for time-sensitive flows.', avatar: 'RM', preferredChannel: 'push' },
  { name: 'Sarah — Sales Manager', description: 'Approval-driven persona who responds fastest to SMS. Email gets read once a day; SMS gets read in minutes.', avatar: 'SM', preferredChannel: 'sms' },
  { name: 'Agnes — Content Editor', description: 'Detail-focused content editor who reviews everything in email — long-form context matters more than speed.', avatar: 'CE', preferredChannel: 'email' },
  { name: 'Sarah — Sales Manager', description: 'Same persona, alternate path: rejected the initial engagement request. Reads SMS first.', avatar: 'LS', preferredChannel: 'sms' },
];

export function generatePersonas(paths: FlowPath[], nodes: FlowNode[]): TestPersona[] {
  return paths.map((path, index) => {
    const profile = personaProfiles[index % personaProfiles.length];

    // Use the profile's preferred channel directly — this is the "AI-derived"
    // persona attribute the demo highlights when validating each path.
    let preferredChannel: MessageChannel = profile.preferredChannel;

    // If the path's send-message nodes don't actually enable that channel,
    // fall back to the first enabled channel on the path.
    let pathSupportsPreferred = false;
    for (const nodeId of path.nodeIds) {
      const node = nodes.find((n) => n.id === nodeId);
      if (node?.data.type === 'sendMessage') {
        const config = node.data.config as SendMessageNodeConfig;
        if (config.enabledChannels?.includes(preferredChannel)) {
          pathSupportsPreferred = true;
          break;
        }
      }
    }
    if (!pathSupportsPreferred) {
      for (const nodeId of path.nodeIds) {
        const node = nodes.find((n) => n.id === nodeId);
        if (node?.data.type === 'sendMessage') {
          const config = node.data.config as SendMessageNodeConfig;
          if (config.enabledChannels?.length > 0) {
            preferredChannel = config.enabledChannels[0];
            break;
          }
        }
      }
    }

    // Build attributes from branch choices + trigger info
    const attributes: { key: string; value: string; displayLabel: string }[] = path.branchChoices.map((choice) => ({
      key: `decision_${choice.decisionNodeId}`,
      value: choice.branch,
      displayLabel: `${choice.label}`,
    }));

    // Add trigger attribute
    const triggerNode = nodes.find((n) => n.data.type === 'trigger');
    if (triggerNode) {
      const config = triggerNode.data.config as TriggerNodeConfig;
      attributes.unshift({
        key: 'trigger_event',
        value: config.event,
        displayLabel: config.event.replace(/\./g, ' → '),
      });
    }

    return {
      id: `persona-${index + 1}`,
      name: profile.name,
      description: profile.description,
      avatar: profile.avatar,
      pathId: path.id,
      attributes,
      preferredChannel,
    };
  });
}
