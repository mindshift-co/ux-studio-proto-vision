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
  // decision-1 NO — push notification (left branch)
  {
    id: 'action-1',
    type: 'performActionNode',
    position: { x: 160, y: 580 },
    data: {
      type: 'performAction',
      label: 'Push Notification',
      subtitle: 'Re-engage via push',
      config: { actionType: 'send_push', description: 'Send push notification to re-engage customer' },
    },
  },
  // decision-1 YES — AI review request (right branch)
  {
    id: 'ai-1',
    type: 'aiAssistantNode',
    position: { x: 620, y: 580 },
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
    position: { x: 620, y: 720 },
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
    id: 'decision-2',
    type: 'decisionNode',
    position: { x: 620, y: 860 },
    data: {
      type: 'decision',
      label: 'Review Submitted?',
      subtitle: 'Check response within 48h',
      config: { condition: 'review_submitted', metric: 'response_rate', yesLabel: 'Submitted', noLabel: 'No Response' },
    },
  },
  // decision-2 NO — wait (left branch)
  {
    id: 'wait-2',
    type: 'waitNode',
    position: { x: 440, y: 1000 },
    data: {
      type: 'wait',
      label: 'Wait 3 Days',
      subtitle: 'Give time to respond',
      config: { duration: 3, unit: 'days' },
    },
  },
  // decision-2 YES — AI upsell (right branch)
  {
    id: 'ai-2',
    type: 'aiAssistantNode',
    position: { x: 800, y: 1000 },
    data: {
      type: 'aiAssistant',
      label: 'AI Upsell Offer',
      subtitle: 'Personalized next purchase',
      config: { model: 'SAP AI Core', task: 'Generate upsell offer', prompt: 'Create a personalized upsell based on the reviewed product' },
    },
  },
  {
    id: 'end-1',
    type: 'endNode',
    position: { x: 620, y: 1160 },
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
  { id: 'e-send2-decision2', source: 'send-2', target: 'decision-2', type: 'plusEdge' },
  { id: 'e-decision2-ai2', source: 'decision-2', target: 'ai-2', sourceHandle: 'yes', type: 'plusEdge', data: { label: 'Yes' } },
  { id: 'e-decision2-wait2', source: 'decision-2', target: 'wait-2', sourceHandle: 'no', type: 'plusEdge', data: { label: 'No' } },
  { id: 'e-ai2-end1', source: 'ai-2', target: 'end-1', type: 'plusEdge' },
  { id: 'e-wait2-end1', source: 'wait-2', target: 'end-1', type: 'plusEdge' },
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

// ── AI-First Orchestration ─────────────────────────────────────────────────

const aiFirstOrchestrationNodes: FlowNode[] = [
  {
    id: 'afo-trigger',
    type: 'triggerNode',
    position: { x: 400, y: 0 },
    data: {
      type: 'trigger',
      label: 'Sales Rep Prompts Joule',
      subtitle: 'Tom asks Joule: find or create a Q2 enterprise re-engagement',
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
  // decision-1 YES (Found) — Tom activates existing flow (RIGHT branch)
  {
    id: 'afo-action-1',
    type: 'performActionNode',
    position: { x: 650, y: 440 },
    data: {
      type: 'performAction',
      label: 'Tom Activates Existing Flow',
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
      config: { reason: 'Existing flow matched and activated' },
    },
  },
  // decision-1 NO (No Match) — Joule drafts a brief, then sends to Lisa (LEFT branch)
  {
    id: 'afo-ai-brief',
    type: 'aiAssistantNode',
    position: { x: 150, y: 440 },
    data: {
      type: 'aiAssistant',
      label: 'Joule Drafts Engagement Brief',
      subtitle: 'Joule compiles a structured brief: goal, target segment, and proposed approach',
      config: { model: 'SAP AI Core', task: 'Draft engagement brief from sales rep request', prompt: 'Summarise the sales rep intent, target client segment (inactive 6+ months), proposed engagement approach, and expected outcomes into a structured brief for management review' },
    },
  },
  {
    id: 'afo-action-2',
    type: 'performActionNode',
    position: { x: 150, y: 580 },
    data: {
      type: 'performAction',
      label: 'Brief Sent to Lisa for Approval',
      subtitle: "Joule submits the engagement brief to the Sales Manager for sign-off",
      config: { actionType: 'submit_approval_request', description: 'Engagement brief forwarded to sales manager for review and approval' },
    },
  },
  {
    id: 'afo-decision-2',
    type: 'decisionNode',
    position: { x: 150, y: 720 },
    data: {
      type: 'decision',
      label: 'Lisa Approves the Brief?',
      subtitle: 'Sales Manager reviews the engagement brief and decides',
      config: { condition: 'manager_approval', yesLabel: 'Approved', noLabel: 'Rejected' },
    },
  },
  // decision-2 NO — Lisa rejects, Tom notified
  {
    id: 'afo-send-1',
    type: 'performActionNode',
    position: { x: 0, y: 880 },
    data: {
      type: 'performAction',
      label: 'Tom Notified: Brief Declined',
      subtitle: 'Joule informs Tom that the engagement brief was not approved',
      config: { actionType: 'notify_requester', description: 'Tom is informed the brief was declined and can revise and resubmit' },
    },
  },
  {
    id: 'afo-end-2',
    type: 'endNode',
    position: { x: 0, y: 1020 },
    data: {
      type: 'end',
      label: 'Brief Declined',
      subtitle: 'Tom can revise his request and resubmit',
      config: { reason: 'Manager rejected engagement brief' },
    },
  },
  // decision-2 YES — brief approved, sent to Richard as task
  {
    id: 'afo-ai-2',
    type: 'performActionNode',
    position: { x: 300, y: 880 },
    data: {
      type: 'performAction',
      label: 'Brief Assigned to Richard',
      subtitle: 'Approved brief lands in Marketing as a task to create the engagement flow',
      config: { actionType: 'assign_brief_to_marketing', description: 'The approved engagement brief is forwarded to the Marketing Manager as a task to build the flow' },
    },
  },
  {
    id: 'afo-wait-1',
    type: 'performActionNode',
    position: { x: 300, y: 1020 },
    data: {
      type: 'performAction',
      label: 'Richard Starts AI Flow Generation',
      subtitle: 'Marketing Manager reviews the brief and triggers the AI agent in Orchestration Studio',
      config: { actionType: 'trigger_ai_generation', description: 'Richard reviews the brief, confirms the scope, and starts the AI flow generation agent' },
    },
  },
  {
    id: 'afo-ai-gen',
    type: 'aiAssistantNode',
    position: { x: 300, y: 1160 },
    data: {
      type: 'aiAssistant',
      label: 'AI Generates Engagement Flow',
      subtitle: 'AI agent builds the full flow structure and drafts message content from the brief',
      config: { model: 'SAP AI Core', task: 'Generate engagement flow and message content from brief', prompt: 'Build a personalised re-engagement flow for clients inactive 6+ months: structure, timing, email and SMS content tailored to the approved brief' },
    },
  },
  {
    id: 'afo-decision-3',
    type: 'decisionNode',
    position: { x: 300, y: 1300 },
    data: {
      type: 'decision',
      label: 'Richard Happy with the Flow?',
      subtitle: 'Richard reviews the AI-generated flow and decides if it is ready',
      config: { condition: 'flow_approved_by_marketing', yesLabel: 'Approved', noLabel: 'Needs Revision' },
    },
  },
  // decision-3 NO — Richard needs changes, sends back for revision
  {
    id: 'afo-action-no3',
    type: 'performActionNode',
    position: { x: 100, y: 1460 },
    data: {
      type: 'performAction',
      label: 'Richard Requests Revision',
      subtitle: 'Adds comments and sends flow back for AI re-generation',
      config: { actionType: 'request_revision', description: 'Richard annotates what needs to change and triggers a revision cycle' },
    },
  },
  {
    id: 'afo-end-3',
    type: 'endNode',
    position: { x: 100, y: 1600 },
    data: {
      type: 'end',
      label: 'Revision in Progress',
      subtitle: 'Flow returns to Richard after revisions are complete',
      config: { reason: 'Flow revision cycle initiated' },
    },
  },
  // decision-3 YES — task created for Agnes, then Agnes reviews messages
  {
    id: 'afo-action-task',
    type: 'performActionNode',
    position: { x: 500, y: 1460 },
    data: {
      type: 'performAction',
      label: 'Finalize messages task created',
      subtitle: 'Task for Agnes',
      config: { actionType: 'create_task', description: 'A task is created in the system for Agnes to finalize the pre-generated message content' },
    },
  },
  {
    id: 'afo-send-2',
    type: 'performActionNode',
    position: { x: 500, y: 1600 },
    data: {
      type: 'performAction',
      label: 'Agnes Finalizes Message Content',
      subtitle: 'Content Editor reviews and approves the AI-drafted email and SMS copy',
      config: { actionType: 'content_review', description: 'Agnes opens the pre-generated message drafts in Orchestration Studio and finalizes the copy for email and SMS channels' },
    },
  },
  {
    id: 'afo-action-3',
    type: 'performActionNode',
    position: { x: 500, y: 1740 },
    data: {
      type: 'performAction',
      label: 'Richard Approves Finalized Flow',
      subtitle: 'Marketing Manager gives final sign-off on flow logic and message content',
      config: { actionType: 'flow_final_approval', description: 'Richard reviews the complete flow with Agnes\'s finalized messages and approves it for activation' },
    },
  },
  // Lisa reviews and decides — single step replaces the previous redundant action+decision pair
  {
    id: 'afo-decision-4',
    type: 'decisionNode',
    position: { x: 500, y: 1880 },
    data: {
      type: 'decision',
      label: 'Lisa Approves for Activation?',
      subtitle: 'Sales Manager reviews the flow summary in CRM and gives the final go-ahead',
      config: { condition: 'lisa_final_approval', yesLabel: 'Approved', noLabel: 'Needs Changes' },
    },
  },
  // decision-4 YES — enable flow and Tom activates (RIGHT branch)
  {
    id: 'afo-action-enable',
    type: 'performActionNode',
    position: { x: 700, y: 2040 },
    data: {
      type: 'performAction',
      label: 'Flow Enabled for Organisation',
      subtitle: 'Flow is marked active and made available for the target LoB',
      config: { actionType: 'flow_marked_eligible', description: 'Flow is marked as eligible and enabled for the target organisation and line of business' },
    },
  },
  {
    id: 'afo-action-5',
    type: 'performActionNode',
    position: { x: 700, y: 2180 },
    data: {
      type: 'performAction',
      label: 'Tom Activates Flow',
      subtitle: 'Sales Rep activates — 320 enterprise accounts enter the journey',
      config: { actionType: 'flow_activation', description: 'Sales Rep activates the newly created engagement flow from CRM' },
    },
  },
  {
    id: 'afo-end-4',
    type: 'endNode',
    position: { x: 700, y: 2320 },
    data: {
      type: 'end',
      label: 'Flow Live',
      subtitle: 'AI-first orchestration complete — engagement running',
      config: { reason: 'Flow successfully created and activated' },
    },
  },
  // decision-4 NO — change request back to Richard (LEFT branch)
  {
    id: 'afo-action-change',
    type: 'performActionNode',
    position: { x: 300, y: 2040 },
    data: {
      type: 'performAction',
      label: 'Lisa Sends Change Request to Richard',
      subtitle: 'Lisa annotates feedback and returns flow to Marketing for revision',
      config: { actionType: 'change_request', description: 'Lisa sends a change request back to Richard with her feedback on the flow' },
    },
  },
];

const aiFirstOrchestrationEdges: FlowEdge[] = [
  { id: 'afo-e1', source: 'afo-trigger', target: 'afo-ai-1', type: 'plusEdge' },
  { id: 'afo-e2', source: 'afo-ai-1', target: 'afo-decision-1', type: 'plusEdge' },
  // decision-1 YES (Found) → Tom activates existing flow (right branch)
  { id: 'afo-e4b', source: 'afo-decision-1', target: 'afo-action-1', sourceHandle: 'yes', type: 'plusEdge', data: { label: 'Found' } },
  { id: 'afo-e4', source: 'afo-action-1', target: 'afo-end-1', type: 'plusEdge' },
  // decision-1 NO (No Match) → Joule drafts brief → sent to Lisa (left branch)
  { id: 'afo-e3', source: 'afo-decision-1', target: 'afo-ai-brief', sourceHandle: 'no', type: 'plusEdge', data: { label: 'No Match' } },
  { id: 'afo-e3b', source: 'afo-ai-brief', target: 'afo-action-2', type: 'plusEdge' },
  { id: 'afo-e6', source: 'afo-action-2', target: 'afo-decision-2', type: 'plusEdge' },
  // decision-2 YES (Approved) → AI generates flow (right branch)
  { id: 'afo-e9', source: 'afo-decision-2', target: 'afo-ai-2', sourceHandle: 'yes', type: 'plusEdge', data: { label: 'Approved' } },
  { id: 'afo-e10', source: 'afo-ai-2', target: 'afo-wait-1', type: 'plusEdge' },
  { id: 'afo-e11', source: 'afo-wait-1', target: 'afo-ai-gen', type: 'plusEdge' },
  { id: 'afo-e11b', source: 'afo-ai-gen', target: 'afo-decision-3', type: 'plusEdge' },
  // decision-2 NO (Rejected) → Tom notified (left branch)
  { id: 'afo-e7', source: 'afo-decision-2', target: 'afo-send-1', sourceHandle: 'no', type: 'plusEdge', data: { label: 'Rejected' } },
  { id: 'afo-e8', source: 'afo-send-1', target: 'afo-end-2', type: 'plusEdge' },
  // decision-3 YES (Approved) → task for Agnes → Agnes reviews → Richard approves (right branch)
  { id: 'afo-e14', source: 'afo-decision-3', target: 'afo-action-task', sourceHandle: 'yes', type: 'plusEdge', data: { label: 'Approved' } },
  { id: 'afo-e15', source: 'afo-action-task', target: 'afo-send-2', type: 'plusEdge' },
  { id: 'afo-e16', source: 'afo-send-2', target: 'afo-action-3', type: 'plusEdge' },
  { id: 'afo-e17', source: 'afo-action-3', target: 'afo-decision-4', type: 'plusEdge' },
  // decision-3 NO (Needs Revision) → Richard requests revision (left branch)
  { id: 'afo-e12', source: 'afo-decision-3', target: 'afo-action-no3', sourceHandle: 'no', type: 'plusEdge', data: { label: 'Needs Revision' } },
  { id: 'afo-e13', source: 'afo-action-no3', target: 'afo-end-3', type: 'plusEdge' },
  // decision-4 YES (Approved) → enable flow → Tom activates → Flow Live (right branch)
  { id: 'afo-e19', source: 'afo-decision-4', target: 'afo-action-enable', sourceHandle: 'yes', type: 'plusEdge', data: { label: 'Approved' } },
  { id: 'afo-e20', source: 'afo-action-enable', target: 'afo-action-5', type: 'plusEdge' },
  { id: 'afo-e21', source: 'afo-action-5', target: 'afo-end-4', type: 'plusEdge' },
  // decision-4 NO (Needs Changes) → Lisa sends change request back to Richard → Richard revises (loop)
  { id: 'afo-e22', source: 'afo-decision-4', target: 'afo-action-change', sourceHandle: 'no', type: 'plusEdge', data: { label: 'Needs Changes' } },
  { id: 'afo-e23', source: 'afo-action-change', target: 'afo-action-3', type: 'plusEdge', data: { label: 'Revise & Resubmit', backEdge: true } },
];

// Re-export templates with the new AI-First Orchestration entry appended
// (exported separately so flows.ts can reference the nodes/edges directly)
export const aiFirstOrchestrationTemplate = {
  id: 'tpl-ai-orchestration',
  name: 'AI-First Orchestration',
  description: 'Cross-functional engagement request flow: Sales Rep prompts Joule → manager approval → AI pre-generates flow → Marketing team reviews → activation. Demonstrates AI-assisted cross-system orchestration.',
  lob: 'Sales' as const,
  icon: 'business-objects-experience',
  nodes: aiFirstOrchestrationNodes,
  edges: aiFirstOrchestrationEdges,
  estimatedAudience: 320,
};

// Register in the templates array
templates.push(aiFirstOrchestrationTemplate);
