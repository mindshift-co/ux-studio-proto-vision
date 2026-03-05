import type {
  MessageTemplate,
  LandingPageTemplate,
  MediaAsset,
  FlowSnippet,
} from '@/types/assetLibrary';

/* ── Message Templates (6) ───────────────────────────────── */

export const messageTemplates: MessageTemplate[] = [
  {
    id: 'msg-welcome-email',
    name: 'Welcome Email',
    channel: 'email',
    subject: 'Welcome to {{company}}!',
    body: 'Hi {{firstName}}, thanks for signing up...',
    icon: 'email',
  },
  {
    id: 'msg-order-confirm',
    name: 'Order Confirmation',
    channel: 'email',
    subject: 'Your order #{{orderId}} is confirmed',
    body: 'Thank you for your purchase...',
    icon: 'receipt',
  },
  {
    id: 'msg-cart-reminder',
    name: 'Cart Reminder',
    channel: 'sms',
    body: 'Hi {{firstName}}, you left items in your cart. Complete your purchase now!',
    icon: 'cart',
  },
  {
    id: 'msg-flash-sale',
    name: 'Flash Sale',
    channel: 'push',
    body: '24-hour flash sale! Up to 50% off selected items.',
    icon: 'retail-store',
  },
  {
    id: 'msg-shipping-update',
    name: 'Shipping Update',
    channel: 'whatsapp',
    body: 'Your order #{{orderId}} has been shipped. Track: {{trackingUrl}}',
    icon: 'shipping-status',
  },
  {
    id: 'msg-feedback-request',
    name: 'Feedback Request',
    channel: 'email',
    subject: 'How was your experience?',
    body: 'We would love to hear your feedback on your recent purchase.',
    icon: 'feedback',
  },
  {
    id: 'msg-rcs-promo',
    name: 'RCS Promotion',
    channel: 'rcs',
    body: 'Check out our latest deals! Tap below to browse our new collection.',
    icon: 'marketing-campaign',
  },
  {
    id: 'msg-teams-notification',
    name: 'Teams Notification',
    channel: 'msteams',
    body: 'New customer inquiry assigned to you. Click to view details.',
    icon: 'collaborate',
  },
];

/* ── Landing Page Templates (5) ──────────────────────────── */

export const landingPageTemplates: LandingPageTemplate[] = [
  {
    id: 'lp-lead-capture',
    name: 'Lead Capture Form',
    pageType: 'form',
    description: 'Collect visitor information with a clean signup form',
    icon: 'form',
  },
  {
    id: 'lp-satisfaction-survey',
    name: 'Satisfaction Survey',
    pageType: 'form',
    description: 'Gather customer satisfaction ratings and comments',
    icon: 'survey',
  },
  {
    id: 'lp-promo-offer',
    name: 'Promotional Offer',
    pageType: 'promo',
    description: 'Showcase a limited-time promotional deal',
    icon: 'sales-notification',
  },
  {
    id: 'lp-product-showcase',
    name: 'Product Showcase',
    pageType: 'info',
    description: 'Highlight a product with images, features, and CTA',
    icon: 'product',
  },
  {
    id: 'lp-event-registration',
    name: 'Event Registration',
    pageType: 'form',
    description: 'Registration page for webinars or events',
    icon: 'appointment',
  },
];

/* ── Media Assets (5) ────────────────────────────────────── */

export const mediaAssets: MediaAsset[] = [
  {
    id: 'media-hero-banner',
    filename: 'hero-banner.jpg',
    url: '/assets/media/hero-banner.jpg',
    mediaType: 'image',
    fileSize: '245 KB',
    icon: 'background',
  },
  {
    id: 'media-company-logo',
    filename: 'company-logo.svg',
    url: '/assets/media/company-logo.svg',
    mediaType: 'image',
    fileSize: '12 KB',
    icon: 'picture',
  },
  {
    id: 'media-product-brochure',
    filename: 'product-brochure.pdf',
    url: '/assets/media/product-brochure.pdf',
    mediaType: 'document',
    fileSize: '1.8 MB',
    icon: 'pdf-attachment',
  },
  {
    id: 'media-product-demo',
    filename: 'product-demo.mp4',
    url: '/assets/media/product-demo.mp4',
    mediaType: 'video',
    fileSize: '24.5 MB',
    icon: 'video',
  },
  {
    id: 'media-promo-graphic',
    filename: 'promo-graphic.png',
    url: '/assets/media/promo-graphic.png',
    mediaType: 'image',
    fileSize: '380 KB',
    icon: 'picture',
  },
];

/* ── Flow Snippets (3) ───────────────────────────────────── */

export const flowSnippets: FlowSnippet[] = [
  {
    id: 'snip-send-wait-check',
    name: 'Send + Wait + Check',
    description: 'Send a message, wait, then check engagement',
    icon: 'process',
    nodes: [
      { type: 'sendMessage', label: 'Send Message', offsetX: 0, offsetY: 0 },
      { type: 'wait', label: 'Wait 1 Day', offsetX: 0, offsetY: 150, config: { duration: 1, unit: 'days' } },
      { type: 'decision', label: 'Email Opened?', offsetX: 0, offsetY: 300, config: { condition: 'email.opened', yesLabel: 'Yes', noLabel: 'No' } },
    ],
    edges: [
      { sourceIndex: 0, targetIndex: 1 },
      { sourceIndex: 1, targetIndex: 2 },
    ],
  },
  {
    id: 'snip-ab-test',
    name: 'A/B Test Messages',
    description: 'Split traffic and send two message variants',
    icon: 'split',
    nodes: [
      { type: 'decision', label: 'A/B Split', offsetX: 0, offsetY: 0, config: { condition: 'random() < 0.5', yesLabel: 'Variant A', noLabel: 'Variant B' } },
      { type: 'sendMessage', label: 'Variant A', offsetX: -150, offsetY: 150 },
      { type: 'sendMessage', label: 'Variant B', offsetX: 150, offsetY: 150 },
    ],
    edges: [
      { sourceIndex: 0, targetIndex: 1 },
      { sourceIndex: 0, targetIndex: 2 },
    ],
  },
  {
    id: 'snip-retry-escalate',
    name: 'Retry with Escalation',
    description: 'Send, wait, retry once, then escalate to agent',
    icon: 'restart',
    nodes: [
      { type: 'sendMessage', label: 'Initial Message', offsetX: 0, offsetY: 0 },
      { type: 'wait', label: 'Wait 2 Hours', offsetX: 0, offsetY: 150, config: { duration: 2, unit: 'hours' } },
      { type: 'sendMessage', label: 'Retry Message', offsetX: 0, offsetY: 300 },
      { type: 'performAction', label: 'Escalate to Agent', offsetX: 0, offsetY: 450, config: { actionType: 'escalate', description: 'Route to live agent' } },
    ],
    edges: [
      { sourceIndex: 0, targetIndex: 1 },
      { sourceIndex: 1, targetIndex: 2 },
      { sourceIndex: 2, targetIndex: 3 },
    ],
  },
];
