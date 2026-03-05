import type { FlowTemplate, FlowNode, FlowEdge } from '@/types/flow';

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
      subtitle: 'Email with order details',
      config: {
        nodeName: 'Order Confirmation',
        sourceText: 'Thank you for your purchase',
        enabledChannels: ['email'],
        channelContents: {
          email: { status: 'created' as const, body: 'Thank you for your purchase', subject: 'Your order is confirmed!' },
        },
      },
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
    position: { x: 200, y: 580 },
    data: {
      type: 'aiAssistant',
      label: 'AI Review Request',
      subtitle: 'Generate personalized ask',
      config: { model: 'SAP AI Core', task: 'Generate review request', prompt: 'Create a personalized product review request based on the ordered items' },
    },
  },
  {
    id: 'send-2',
    type: 'sendMessageNode',
    position: { x: 200, y: 720 },
    data: {
      type: 'sendMessage',
      label: 'Send Review Request',
      subtitle: 'Follow-up email',
      config: {
        nodeName: 'Review Request',
        sourceText: 'We\'d love to hear your feedback',
        enabledChannels: ['email'],
        channelContents: {
          email: { status: 'created' as const, body: 'We\'d love to hear your feedback', subject: 'How was your purchase?' },
        },
      },
    },
  },
  {
    id: 'action-1',
    type: 'performActionNode',
    position: { x: 600, y: 580 },
    data: {
      type: 'performAction',
      label: 'Push Notification',
      subtitle: 'Re-engage via push',
      config: { actionType: 'send_push', description: 'Send push notification to re-engage customer' },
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
  { id: 'e-trigger-send1', source: 'trigger-1', target: 'send-1', type: 'plusEdge' },
  { id: 'e-send1-wait1', source: 'send-1', target: 'wait-1', type: 'plusEdge' },
  { id: 'e-wait1-decision1', source: 'wait-1', target: 'decision-1', type: 'plusEdge' },
  { id: 'e-decision1-ai1', source: 'decision-1', target: 'ai-1', sourceHandle: 'yes', type: 'plusEdge', data: { label: 'Yes' } },
  { id: 'e-decision1-action1', source: 'decision-1', target: 'action-1', sourceHandle: 'no', type: 'plusEdge', data: { label: 'No' } },
  { id: 'e-ai1-send2', source: 'ai-1', target: 'send-2', type: 'plusEdge' },
  { id: 'e-send2-end1', source: 'send-2', target: 'end-1', type: 'plusEdge' },
  { id: 'e-action1-end1', source: 'action-1', target: 'end-1', type: 'plusEdge' },
];

export const templates: FlowTemplate[] = [
  {
    id: 'tpl-order-confirmation',
    name: 'Order Confirmation',
    description: 'Automated post-purchase engagement: confirm order, wait, then branch based on email opens to request reviews or re-engage via push.',
    lob: 'Commerce',
    icon: 'cart',
    nodes: orderConfirmationNodes,
    edges: orderConfirmationEdges,
    estimatedAudience: 15_000,
  },
  {
    id: 'tpl-welcome-series',
    name: 'Welcome Series',
    description: 'Onboard new customers with a 3-email series introducing your brand, products, and a first-purchase incentive.',
    lob: 'Marketing',
    icon: 'hello-world',
    nodes: [],
    edges: [],
    estimatedAudience: 8_500,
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
  {
    id: 'tpl-cart-abandonment',
    name: 'Cart Abandonment',
    description: 'Recover abandoned carts with timed reminders, discount offers, and push notifications.',
    lob: 'Commerce',
    icon: 'cart-full',
    nodes: [],
    edges: [],
    estimatedAudience: 22_000,
  },
];
