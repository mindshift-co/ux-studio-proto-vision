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

  const edgesBySource = new Map<string, FlowEdge[]>();
  for (const edge of edges) {
    const key = edge.sourceHandle ? `${edge.source}::${edge.sourceHandle}` : edge.source;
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
  ) {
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
      );
    }
  }

  dfs(trigger.id, [], [], []);
  return paths;
}

/* ── Persona generation (deterministic) ─────────────────── */

const personaProfiles: { name: string; description: string; avatar: string }[] = [
  { name: 'Sarah — Engaged Buyer', description: 'An enthusiastic customer who opens every email and engages with all communications.', avatar: 'SB' },
  { name: 'Marcus — Silent Recipient', description: 'A customer who rarely opens emails, triggering re-engagement paths.', avatar: 'MR' },
  { name: 'Aisha — Multi-Channel User', description: 'Prefers receiving messages across multiple channels simultaneously.', avatar: 'AU' },
  { name: 'Leo — Quick Responder', description: 'Responds immediately to triggers, fast-tracking through wait periods.', avatar: 'LR' },
];

export function generatePersonas(paths: FlowPath[], nodes: FlowNode[]): TestPersona[] {
  return paths.map((path, index) => {
    const profile = personaProfiles[index % personaProfiles.length];

    // Determine preferred channel from sendMessage nodes in this path
    let preferredChannel: MessageChannel = 'email';
    for (const nodeId of path.nodeIds) {
      const node = nodes.find((n) => n.id === nodeId);
      if (node?.data.type === 'sendMessage') {
        const config = node.data.config as SendMessageNodeConfig;
        if (config.enabledChannels?.length > 0) {
          preferredChannel = config.enabledChannels[0];
        }
        break;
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
