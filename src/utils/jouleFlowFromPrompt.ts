import type { EngagementFlow, FlowEdge, FlowNode, FlowTemplate, LineOfBusiness } from '@/types/flow';
import { templates } from '@/mock/templates';

interface PromptMatch {
  template: FlowTemplate;
  flowName: string;
  description: string;
  lob: LineOfBusiness;
}

const orderTemplate = templates.find((t) => t.id === 'tpl-order-confirmation')!;
const welcomeTemplate = templates.find((t) => t.id === 'tpl-welcome-series')!;
const cartTemplate = templates.find((t) => t.id === 'tpl-cart-abandonment')!;

/**
 * Keyword router — every prompt lands on one of three populated, omnichannel templates.
 * Order matters: more specific keywords first.
 */
function pickTemplate(prompt: string): PromptMatch {
  const p = prompt.toLowerCase();

  if (/(welcome|onboard|new customer|new subscriber|sign[- ]?up)/.test(p)) {
    return {
      template: welcomeTemplate,
      flowName: 'Welcome Series',
      description: welcomeTemplate.description,
      lob: 'Marketing',
    };
  }

  if (/(cart|abandon|recover|checkout)/.test(p)) {
    return {
      template: cartTemplate,
      flowName: 'Cart Recovery',
      description: cartTemplate.description,
      lob: 'Commerce',
    };
  }

  // Default: order confirmation / post-purchase / re-engagement / generic.
  return {
    template: orderTemplate,
    flowName: deriveTitleFromPrompt(prompt) || 'Order Confirmation',
    description: orderTemplate.description,
    lob: 'Commerce',
  };
}

function deriveTitleFromPrompt(prompt: string): string {
  const cleaned = prompt
    .replace(/^(create|build|design|set ?up|make|generate)\s+(a|an|the)?\s*/i, '')
    .replace(/\s+for\s+.+$/i, '')
    .replace(/\s+flow\s*$/i, '')
    .trim();
  if (!cleaned) return '';
  const words = cleaned.split(/\s+/).slice(0, 4);
  return words
    .map((w) =>
      // Capitalise each hyphen-separated segment too: "post-purchase" → "Post-Purchase".
      w
        .split('-')
        .map((seg) => (seg ? seg.charAt(0).toUpperCase() + seg.slice(1) : seg))
        .join('-'),
    )
    .join(' ');
}

function instantiate(template: FlowTemplate, flowId: string): { nodes: FlowNode[]; edges: FlowEdge[] } {
  const idMap = new Map<string, string>();
  const nodes = template.nodes.map((n) => {
    const newId = `${flowId}-${n.id}`;
    idMap.set(n.id, newId);
    return { ...n, id: newId } as FlowNode;
  });
  const edges = template.edges.map((e) => ({
    ...e,
    id: `${flowId}-${e.id}`,
    source: idMap.get(e.source) ?? e.source,
    target: idMap.get(e.target) ?? e.target,
  })) as FlowEdge[];
  return { nodes, edges };
}

export interface JouleFlowResult {
  flow: EngagementFlow;
  message: string;
}

export function buildFlowFromPrompt(prompt: string): JouleFlowResult {
  const match = pickTemplate(prompt);
  const flowId = `flow-joule-${Date.now()}`;
  const { nodes, edges } = instantiate(match.template, flowId);
  const today = new Date().toISOString().slice(0, 10);

  const flow: EngagementFlow = {
    id: flowId,
    name: match.flowName,
    description: match.description,
    lob: match.lob,
    status: 'draft',
    lastModified: today,
    createdAt: today,
    messagesSent: 0,
    nodes,
    edges,
    estimatedAudience: match.template.estimatedAudience,
  };

  const message = `I drafted a ${match.flowName} flow. Have a look and tell me if you'd like changes.`;
  return { flow, message };
}
