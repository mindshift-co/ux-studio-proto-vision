import type { FlowTemplate, FlowNode, FlowEdge } from '@/types/flow';
import type { SendMessageNodeConfig } from '@/types/node';

/* ─── Helper: build a Send Message config with all three channels prefilled ─ */
function makeSend(opts: {
  nodeName: string;
  emailSubject: string;
  emailBody: string;
  smsBody: string;
  pushTitle: string;
  pushBody: string;
  enabledChannels?: ('email' | 'sms' | 'push')[];
}): SendMessageNodeConfig {
  const enabled = opts.enabledChannels ?? ['email', 'sms', 'push'];
  return {
    nodeName: opts.nodeName,
    sourceText: opts.emailBody,
    enabledChannels: enabled,
    channelContents: {
      ...(enabled.includes('email') && {
        email: {
          status: 'created' as const,
          subject: opts.emailSubject,
          body: opts.emailBody,
        },
      }),
      ...(enabled.includes('sms') && {
        sms: {
          status: 'created' as const,
          body: opts.smsBody,
        },
      }),
      ...(enabled.includes('push') && {
        push: {
          status: 'created' as const,
          title: opts.pushTitle,
          body: opts.pushBody,
        },
      }),
    },
  };
}

/* ──────────────────────────────────────────────────────────────────────────
 * 1. Order Confirmation — omnichannel post-purchase
 *    Trigger → Send Confirmation (E+S+P) → Wait 2d → Decision (opened?)
 *      Yes → AI Review Request → Send Review Request (E+P) → End
 *      No  → Send Re-engagement Nudge (S+P) → End
 * ────────────────────────────────────────────────────────────────────────── */

const orderConfirmationNodes: FlowNode[] = [
  {
    id: 'trigger-1',
    type: 'triggerNode',
    position: { x: 400, y: 0 },
    data: {
      type: 'trigger',
      label: 'Order Placed',
      subtitle: 'When a new order is confirmed',
      config: { event: 'order.placed', description: 'Triggered when a customer completes a purchase' },
    },
  },
  {
    id: 'send-1',
    type: 'sendMessageNode',
    position: { x: 400, y: 140 },
    data: {
      type: 'sendMessage',
      label: 'Send Confirmation',
      subtitle: 'Order received, on its way',
      config: makeSend({
        nodeName: 'Order Confirmation',
        emailSubject: 'Your order is confirmed!',
        emailBody: "Thanks for your order! We've received it and will let you know as soon as it ships. You can track everything in your account at any time.",
        smsBody: "Order confirmed. We'll let you know when it ships. Track in your account anytime.",
        pushTitle: 'Order confirmed',
        pushBody: "Thanks for your order. We'll let you know the moment it ships.",
      }),
    },
  },
  {
    id: 'wait-1',
    type: 'waitNode',
    position: { x: 400, y: 280 },
    data: {
      type: 'wait',
      label: 'Wait 2 Days',
      subtitle: 'Allow time to receive order',
      config: { duration: 2, unit: 'days' },
    },
  },
  {
    id: 'decision-1',
    type: 'decisionNode',
    position: { x: 400, y: 420 },
    data: {
      type: 'decision',
      label: 'Email Opened?',
      subtitle: 'Check engagement',
      config: { condition: 'email_opened', metric: 'open_rate', yesLabel: 'Opened', noLabel: 'Not Opened' },
    },
  },
  {
    id: 'ai-1',
    type: 'aiAssistantNode',
    position: { x: 620, y: 580 },
    data: {
      type: 'aiAssistant',
      label: 'Personalize Review Ask',
      subtitle: 'Joule writes per-customer copy',
      config: { model: 'SAP AI Core', task: 'Generate review request', prompt: 'Create a personalized product review request based on the ordered items and customer history' },
    },
  },
  {
    id: 'send-2',
    type: 'sendMessageNode',
    position: { x: 620, y: 720 },
    data: {
      type: 'sendMessage',
      label: 'Send Review Request',
      subtitle: 'Ask for feedback',
      config: makeSend({
        nodeName: 'Review Request',
        emailSubject: 'How was your purchase?',
        emailBody: "We'd love to hear what you think. A quick review helps other shoppers find what they love — and it only takes a minute.",
        smsBody: "How was your purchase? Tap to leave a quick review (1 min): {{review_link}}",
        pushTitle: 'How was it?',
        pushBody: 'Leave a quick review — it only takes a minute.',
        enabledChannels: ['email', 'push'],
      }),
    },
  },
  {
    id: 'send-3',
    type: 'sendMessageNode',
    position: { x: 180, y: 580 },
    data: {
      type: 'sendMessage',
      label: 'Send Re-engagement Nudge',
      subtitle: 'Bring them back',
      config: makeSend({
        nodeName: 'Re-engagement Nudge',
        emailSubject: '',
        emailBody: '',
        smsBody: "Did you receive your order? Tap to track or get help: {{track_link}}",
        pushTitle: 'Your order is here',
        pushBody: 'Tap to track delivery or chat with support if anything is off.',
        enabledChannels: ['sms', 'push'],
      }),
    },
  },
  {
    id: 'end-1',
    type: 'endNode',
    position: { x: 400, y: 880 },
    data: {
      type: 'end',
      label: 'End Flow',
      subtitle: 'Engagement complete',
      config: { reason: 'Flow completed successfully' },
    },
  },
];

const orderConfirmationEdges: FlowEdge[] = [
  { id: 'oc-e1', source: 'trigger-1', target: 'send-1', type: 'plusEdge' },
  { id: 'oc-e2', source: 'send-1', target: 'wait-1', type: 'plusEdge' },
  { id: 'oc-e3', source: 'wait-1', target: 'decision-1', type: 'plusEdge' },
  { id: 'oc-e4', source: 'decision-1', target: 'ai-1', sourceHandle: 'yes', type: 'plusEdge', data: { label: 'Opened' } },
  { id: 'oc-e5', source: 'decision-1', target: 'send-3', sourceHandle: 'no', type: 'plusEdge', data: { label: 'Not Opened' } },
  { id: 'oc-e6', source: 'ai-1', target: 'send-2', type: 'plusEdge' },
  { id: 'oc-e7', source: 'send-2', target: 'end-1', type: 'plusEdge' },
  { id: 'oc-e8', source: 'send-3', target: 'end-1', type: 'plusEdge' },
];

/* ──────────────────────────────────────────────────────────────────────────
 * 2. Welcome Series — onboarding for new subscribers
 *    Trigger → Send Welcome (E+P) → Wait 1d → Send Getting Started (E)
 *    → Wait 3d → Decision (engaged?)
 *      Yes → Send Advanced Tips (E) → End
 *      No  → Send Gentle Nudge (S+P) → End
 * ────────────────────────────────────────────────────────────────────────── */

const welcomeSeriesNodes: FlowNode[] = [
  {
    id: 'ws-trigger',
    type: 'triggerNode',
    position: { x: 400, y: 0 },
    data: {
      type: 'trigger',
      label: 'New Subscriber',
      subtitle: 'When someone signs up',
      config: { event: 'user.signup', description: 'Triggered when a new user creates an account or subscribes' },
    },
  },
  {
    id: 'ws-send-welcome',
    type: 'sendMessageNode',
    position: { x: 400, y: 140 },
    data: {
      type: 'sendMessage',
      label: 'Welcome',
      subtitle: 'First hello + small gift',
      config: makeSend({
        nodeName: 'Welcome',
        emailSubject: 'Welcome aboard 👋',
        emailBody: "Welcome aboard — we're glad you're here. Here's a quick look at what you can do next, plus a small gift to get you started.",
        smsBody: "Welcome! Here's 10% off your first order: WELCOME10. Tap to start: {{link}}",
        pushTitle: 'Welcome!',
        pushBody: "We've put together a few things to help you get started.",
        enabledChannels: ['email', 'push'],
      }),
    },
  },
  {
    id: 'ws-wait-1',
    type: 'waitNode',
    position: { x: 400, y: 280 },
    data: {
      type: 'wait',
      label: 'Wait 1 Day',
      subtitle: 'Give them time to settle in',
      config: { duration: 1, unit: 'days' },
    },
  },
  {
    id: 'ws-send-getting-started',
    type: 'sendMessageNode',
    position: { x: 400, y: 420 },
    data: {
      type: 'sendMessage',
      label: 'Getting Started',
      subtitle: 'The 3 things to try first',
      config: makeSend({
        nodeName: 'Getting Started',
        emailSubject: '3 quick things to try',
        emailBody: "Now that you're set up, here are three quick things to try first. They take about a minute each — and they're the best way to see what's possible.",
        smsBody: '',
        pushTitle: '',
        pushBody: '',
        enabledChannels: ['email'],
      }),
    },
  },
  {
    id: 'ws-wait-2',
    type: 'waitNode',
    position: { x: 400, y: 560 },
    data: {
      type: 'wait',
      label: 'Wait 3 Days',
      subtitle: 'See if they engage',
      config: { duration: 3, unit: 'days' },
    },
  },
  {
    id: 'ws-decision',
    type: 'decisionNode',
    position: { x: 400, y: 700 },
    data: {
      type: 'decision',
      label: 'Engaged?',
      subtitle: 'Did they open the last two emails?',
      config: { condition: 'engaged_with_emails', metric: 'engagement_rate', yesLabel: 'Engaged', noLabel: 'Not Engaged' },
    },
  },
  {
    id: 'ws-send-advanced',
    type: 'sendMessageNode',
    position: { x: 620, y: 860 },
    data: {
      type: 'sendMessage',
      label: 'Advanced Tips',
      subtitle: 'Power-user moves',
      config: makeSend({
        nodeName: 'Advanced Tips',
        emailSubject: "You're getting the hang of it — here's what's next",
        emailBody: "You've explored the basics. Here are a few advanced moves that long-time users love — including the one most people miss.",
        smsBody: '',
        pushTitle: '',
        pushBody: '',
        enabledChannels: ['email'],
      }),
    },
  },
  {
    id: 'ws-send-nudge',
    type: 'sendMessageNode',
    position: { x: 180, y: 860 },
    data: {
      type: 'sendMessage',
      label: 'Gentle Nudge',
      subtitle: 'Re-spark interest',
      config: makeSend({
        nodeName: 'Gentle Nudge',
        emailSubject: '',
        emailBody: '',
        smsBody: "Still curious? Here are 3 things people loved most this week: {{link}}",
        pushTitle: 'Take a peek',
        pushBody: '3 things our community loved this week.',
        enabledChannels: ['sms', 'push'],
      }),
    },
  },
  {
    id: 'ws-end',
    type: 'endNode',
    position: { x: 400, y: 1020 },
    data: {
      type: 'end',
      label: 'End Flow',
      subtitle: 'Welcome series complete',
      config: { reason: 'Welcome series finished' },
    },
  },
];

const welcomeSeriesEdges: FlowEdge[] = [
  { id: 'ws-e1', source: 'ws-trigger', target: 'ws-send-welcome', type: 'plusEdge' },
  { id: 'ws-e2', source: 'ws-send-welcome', target: 'ws-wait-1', type: 'plusEdge' },
  { id: 'ws-e3', source: 'ws-wait-1', target: 'ws-send-getting-started', type: 'plusEdge' },
  { id: 'ws-e4', source: 'ws-send-getting-started', target: 'ws-wait-2', type: 'plusEdge' },
  { id: 'ws-e5', source: 'ws-wait-2', target: 'ws-decision', type: 'plusEdge' },
  { id: 'ws-e6', source: 'ws-decision', target: 'ws-send-advanced', sourceHandle: 'yes', type: 'plusEdge', data: { label: 'Engaged' } },
  { id: 'ws-e7', source: 'ws-decision', target: 'ws-send-nudge', sourceHandle: 'no', type: 'plusEdge', data: { label: 'Not Engaged' } },
  { id: 'ws-e8', source: 'ws-send-advanced', target: 'ws-end', type: 'plusEdge' },
  { id: 'ws-e9', source: 'ws-send-nudge', target: 'ws-end', type: 'plusEdge' },
];

/* ──────────────────────────────────────────────────────────────────────────
 * 3. Cart Recovery — multi-channel abandoned cart with progressive incentives
 *    Trigger (cart abandoned) → Wait 1h → Send Reminder (E+P)
 *    → Wait 23h → Decision (recovered?)
 *      Yes → End
 *      No  → Send Discount Offer (E+S+P) → Wait 24h → Decision (recovered?)
 *               Yes → End
 *               No  → End
 * ────────────────────────────────────────────────────────────────────────── */

const cartRecoveryNodes: FlowNode[] = [
  {
    id: 'cr-trigger',
    type: 'triggerNode',
    position: { x: 400, y: 0 },
    data: {
      type: 'trigger',
      label: 'Cart Abandoned',
      subtitle: 'When checkout is left incomplete',
      config: { event: 'cart.abandoned', description: 'Triggered after cart inactive for 30 minutes' },
    },
  },
  {
    id: 'cr-wait-1',
    type: 'waitNode',
    position: { x: 400, y: 140 },
    data: {
      type: 'wait',
      label: 'Wait 1 Hour',
      subtitle: 'Give them a moment',
      config: { duration: 1, unit: 'hours' },
    },
  },
  {
    id: 'cr-send-reminder',
    type: 'sendMessageNode',
    position: { x: 400, y: 280 },
    data: {
      type: 'sendMessage',
      label: 'Friendly Reminder',
      subtitle: "Your cart is waiting",
      config: makeSend({
        nodeName: 'Cart Reminder',
        emailSubject: 'You left a few things behind',
        emailBody: "You left a few things behind. They're still waiting for you — and we'll hold them for the next 48 hours.",
        smsBody: '',
        pushTitle: 'Cart waiting',
        pushBody: "We're holding your cart for the next 48 hours.",
        enabledChannels: ['email', 'push'],
      }),
    },
  },
  {
    id: 'cr-wait-2',
    type: 'waitNode',
    position: { x: 400, y: 420 },
    data: {
      type: 'wait',
      label: 'Wait 23 Hours',
      subtitle: 'See if they come back on their own',
      config: { duration: 23, unit: 'hours' },
    },
  },
  {
    id: 'cr-decision-1',
    type: 'decisionNode',
    position: { x: 400, y: 560 },
    data: {
      type: 'decision',
      label: 'Recovered?',
      subtitle: 'Did they complete checkout?',
      config: { condition: 'order_completed', metric: 'recovery_rate', yesLabel: 'Recovered', noLabel: 'Still Open' },
    },
  },
  {
    id: 'cr-send-discount',
    type: 'sendMessageNode',
    position: { x: 180, y: 720 },
    data: {
      type: 'sendMessage',
      label: 'Discount Offer',
      subtitle: '10% off — last nudge',
      config: makeSend({
        nodeName: 'Cart Discount Offer',
        emailSubject: "Save 10% if you check out today",
        emailBody: "Don't miss out — your cart is still ready. Use code SAVE10 at checkout for 10% off, just for today.",
        smsBody: "Last chance — 10% off your cart with SAVE10. Expires tonight: {{link}}",
        pushTitle: '10% off your cart',
        pushBody: "Use SAVE10 at checkout. Expires tonight.",
      }),
    },
  },
  {
    id: 'cr-wait-3',
    type: 'waitNode',
    position: { x: 180, y: 860 },
    data: {
      type: 'wait',
      label: 'Wait 24 Hours',
      subtitle: 'Final window',
      config: { duration: 24, unit: 'hours' },
    },
  },
  {
    id: 'cr-decision-2',
    type: 'decisionNode',
    position: { x: 180, y: 1000 },
    data: {
      type: 'decision',
      label: 'Recovered?',
      subtitle: 'Did the discount land?',
      config: { condition: 'order_completed', metric: 'recovery_rate', yesLabel: 'Recovered', noLabel: 'No Recovery' },
    },
  },
  {
    id: 'cr-end',
    type: 'endNode',
    position: { x: 400, y: 1160 },
    data: {
      type: 'end',
      label: 'End Flow',
      subtitle: 'Recovery window closed',
      config: { reason: 'Cart recovery flow finished' },
    },
  },
];

const cartRecoveryEdges: FlowEdge[] = [
  { id: 'cr-e1', source: 'cr-trigger', target: 'cr-wait-1', type: 'plusEdge' },
  { id: 'cr-e2', source: 'cr-wait-1', target: 'cr-send-reminder', type: 'plusEdge' },
  { id: 'cr-e3', source: 'cr-send-reminder', target: 'cr-wait-2', type: 'plusEdge' },
  { id: 'cr-e4', source: 'cr-wait-2', target: 'cr-decision-1', type: 'plusEdge' },
  { id: 'cr-e5', source: 'cr-decision-1', target: 'cr-end', sourceHandle: 'yes', type: 'plusEdge', data: { label: 'Recovered' } },
  { id: 'cr-e6', source: 'cr-decision-1', target: 'cr-send-discount', sourceHandle: 'no', type: 'plusEdge', data: { label: 'Still Open' } },
  { id: 'cr-e7', source: 'cr-send-discount', target: 'cr-wait-3', type: 'plusEdge' },
  { id: 'cr-e8', source: 'cr-wait-3', target: 'cr-decision-2', type: 'plusEdge' },
  { id: 'cr-e9', source: 'cr-decision-2', target: 'cr-end', sourceHandle: 'yes', type: 'plusEdge', data: { label: 'Recovered' } },
  { id: 'cr-e10', source: 'cr-decision-2', target: 'cr-end', sourceHandle: 'no', type: 'plusEdge', data: { label: 'No Recovery' } },
];

/* ─── Templates list ──────────────────────────────────────────────────────── */

export const templates: FlowTemplate[] = [
  {
    id: 'tpl-order-confirmation',
    name: 'Order Confirmation',
    description: 'Confirm the order, wait, then branch on opens to request a review or re-engage with a delivery check-in.',
    lob: 'Commerce',
    icon: 'cart',
    nodes: orderConfirmationNodes,
    edges: orderConfirmationEdges,
    estimatedAudience: 15_000,
  },
  {
    id: 'tpl-welcome-series',
    name: 'Welcome Series',
    description: 'Three-touch onboarding for new subscribers — welcome with a small gift, getting started tips, then advanced moves or a gentle nudge.',
    lob: 'Marketing',
    icon: 'hello-world',
    nodes: welcomeSeriesNodes,
    edges: welcomeSeriesEdges,
    estimatedAudience: 8_500,
  },
  {
    id: 'tpl-cart-abandonment',
    name: 'Cart Recovery',
    description: 'Recover abandoned carts in two waves: a friendly reminder, then a 10%-off nudge if they still haven\'t come back.',
    lob: 'Commerce',
    icon: 'cart-full',
    nodes: cartRecoveryNodes,
    edges: cartRecoveryEdges,
    estimatedAudience: 22_000,
  },
  {
    id: 'tpl-lead-nurture',
    name: 'Lead Nurture',
    description: 'Qualify and nurture inbound leads with AI-scored follow-ups and sales handoff triggers.',
    lob: 'Sales',
    icon: 'lead',
    nodes: [],
    edges: [],
    estimatedAudience: 3_200,
  },
  {
    id: 'tpl-ticket-followup',
    name: 'Service Ticket Follow-Up',
    description: 'After ticket resolution, send satisfaction survey and escalate negative feedback to the service team.',
    lob: 'Service',
    icon: 'customer-and-supplier',
    nodes: [],
    edges: [],
    estimatedAudience: 5_800,
  },
];

/* ──────────────────────────────────────────────────────────────────────────
 * AI-First Orchestration — kept for the existing demo flow in flows.ts.
 * Not part of the keyword router. Long-form, big graph.
 * ────────────────────────────────────────────────────────────────────────── */

const aiFirstOrchestrationNodes: FlowNode[] = [
  {
    id: 'afo-trigger',
    type: 'triggerNode',
    position: { x: 400, y: 0 },
    data: {
      type: 'trigger',
      label: 'Sales Rep Prompts Joule',
      subtitle: 'Ryan asks Joule: find or create a Q2 enterprise re-engagement',
      config: { event: 'joule.engagement_request', description: 'Sales rep submits an engagement request via Joule' },
    },
  },
  {
    id: 'afo-ai-1',
    type: 'aiAssistantNode',
    position: { x: 400, y: 140 },
    data: {
      type: 'aiAssistant',
      label: 'Joule Searches Existing Flows',
      subtitle: 'AI scans active engagement flows for a matching use case',
      config: { model: 'SAP AI Core', task: 'Search active flows for matching engagement use case', prompt: 'Analyse request intent, target audience, and CRM context to find a matching active flow' },
    },
  },
  {
    id: 'afo-decision-1',
    type: 'decisionNode',
    position: { x: 400, y: 280 },
    data: {
      type: 'decision',
      label: 'Matching Flow Found?',
      subtitle: 'Joule determines if an existing flow covers the request',
      config: { condition: 'matching_flow_exists', yesLabel: 'Found', noLabel: 'No Match' },
    },
  },
  {
    id: 'afo-action-1',
    type: 'performActionNode',
    position: { x: 650, y: 440 },
    data: {
      type: 'performAction',
      label: 'Ryan Activates Existing Flow',
      subtitle: 'Sales Rep activates the matched flow for 320 accounts',
      config: { actionType: 'activate_existing_flow', description: 'Joule activates the matched engagement flow directly from CRM' },
    },
  },
  {
    id: 'afo-end-1',
    type: 'endNode',
    position: { x: 650, y: 580 },
    data: {
      type: 'end',
      label: 'Flow Live',
      subtitle: 'Engagement running — no new flow needed',
      config: { reason: 'Existing flow activated' },
    },
  },
];

const aiFirstOrchestrationEdges: FlowEdge[] = [
  { id: 'afo-e1', source: 'afo-trigger', target: 'afo-ai-1', type: 'plusEdge' },
  { id: 'afo-e2', source: 'afo-ai-1', target: 'afo-decision-1', type: 'plusEdge' },
  { id: 'afo-e3', source: 'afo-decision-1', target: 'afo-action-1', sourceHandle: 'yes', type: 'plusEdge', data: { label: 'Found' } },
  { id: 'afo-e4', source: 'afo-action-1', target: 'afo-end-1', type: 'plusEdge' },
];

export const aiFirstOrchestrationTemplate = {
  id: 'tpl-ai-orchestration',
  name: 'AI-First Orchestration',
  description: 'Cross-functional engagement request flow: Sales Rep prompts Joule → AI searches → activates or creates.',
  lob: 'Sales' as const,
  icon: 'business-objects-experience',
  nodes: aiFirstOrchestrationNodes,
  edges: aiFirstOrchestrationEdges,
  estimatedAudience: 320,
};
