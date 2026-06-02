import type { ChannelContent, MessageChannel } from '@/types/node';
import { CHANNEL_META } from './channelMeta';

/**
 * Mock Joule content generation. Deterministic — same inputs → same outputs.
 * Two surfaces:
 *   - generateSourceDrafts: produces 2 drafts for the Source Material textarea
 *   - adaptForChannel: transforms a Source Material string into a channel-shaped
 *     ChannelContent (subject/title/body, respecting per-channel maxLength)
 *
 * No LLM is called. Drafts are keyed by node label intent (order/welcome/follow-up
 * /reminder/etc.) so the demo never embarrasses itself with a generic placeholder.
 */

interface DraftBank {
  [intent: string]: string[];
}

const SOURCE_DRAFTS: DraftBank = {
  'order confirmation': [
    "Thanks for your order! We've received it and will let you know as soon as it ships. You can track everything in your account at any time.",
    "Your order is confirmed — we're on it. We'll send another note the moment it's on its way. Need to make a change? Just reply.",
  ],
  'review request': [
    "Hope you're enjoying your purchase! A quick review would mean a lot — and it helps other shoppers find what they love. It only takes a minute.",
    "How's everything going with your order? We'd love to hear what you think. Tap below to leave a quick review and let us know.",
  ],
  'welcome': [
    "Welcome aboard — we're glad you're here. Here's a quick look at what you can do next, plus a small gift to get you started.",
    "Hi! Thanks for joining. Take a look around — we've put together a few things to help you make the most of it from day one.",
  ],
  'follow-up': [
    "Just checking in — wanted to make sure everything's working out. Hit reply if there's anything we can do.",
    "Following up on your recent visit. We thought you might like a closer look at what's new since you were last here.",
  ],
  'cart': [
    "You left a few things behind. They're still waiting for you — and we'll hold them for the next 48 hours.",
    "Don't miss out — your cart is ready when you are. We saved everything you picked, plus an extra perk if you check out today.",
  ],
  'reminder': [
    "Friendly reminder: your appointment is coming up. Tap to confirm, reschedule, or add it to your calendar.",
    "Quick heads-up — we wanted to make sure you're all set. Let us know if anything's changed.",
  ],
};

const FALLBACK_DRAFTS = [
  "Hi there — we wanted to reach out with an update we thought you'd want to know about. Take a look and let us know what you think.",
  "Quick note from us — we've got something we think you'll like. Tap below to see what's new, and reply anytime if you have questions.",
];

function pickIntent(label: string): string {
  const l = label.toLowerCase();
  if (/(confirm|order|receipt|purchase)/.test(l)) return 'order confirmation';
  if (/(review|rating|feedback)/.test(l)) return 'review request';
  if (/(welcome|onboard|hello)/.test(l)) return 'welcome';
  if (/(follow|check[- ]?in|nudge)/.test(l)) return 'follow-up';
  if (/(cart|abandon|recover)/.test(l)) return 'cart';
  if (/(remind|appointment|upcoming)/.test(l)) return 'reminder';
  return '';
}

export function generateSourceDrafts(nodeLabel: string): string[] {
  const intent = pickIntent(nodeLabel || '');
  return intent ? SOURCE_DRAFTS[intent] : FALLBACK_DRAFTS;
}

/* ── Per-channel adaptation ──────────────────────────────────────────────── */

function clamp(text: string, max?: number): string {
  if (!max || text.length <= max) return text;
  return text.slice(0, max - 1).trimEnd() + '…';
}

function deriveSubject(source: string, nodeLabel: string): string {
  if (nodeLabel && nodeLabel.length <= 60) return nodeLabel;
  // First sentence, capped.
  const firstSentence = source.split(/[.!?]/)[0].trim();
  return clamp(firstSentence, 60);
}

function derivePushTitle(nodeLabel: string): string {
  if (nodeLabel) return clamp(nodeLabel, 50);
  return 'New update';
}

function tightenForPush(source: string): string {
  const sentences = source.split(/(?<=[.!?])\s+/).filter(Boolean);
  if (sentences.length === 0) return source.trim();
  const first = sentences[0].replace(/^(hi|hey|hello)[^.,!?]*[.,!?]\s*/i, '').trim();
  // Aim for ~80–100 chars: first sentence, optionally a short follow-up clause.
  if (first.length >= 70 || sentences.length === 1) return first;
  const second = sentences[1]?.replace(/[.!?]\s*$/, '').trim() || '';
  if (!second) return first;
  return `${first} ${second}`.length <= 110 ? `${first} ${second}` : first;
}

export function adaptForChannel(
  sourceText: string,
  channel: MessageChannel,
  nodeLabel: string,
): Partial<ChannelContent> {
  const meta = CHANNEL_META[channel];
  const max = meta.maxLength;

  switch (channel) {
    case 'email': {
      const subject = deriveSubject(sourceText, nodeLabel);
      return {
        status: 'created',
        subject,
        body: sourceText,
      };
    }

    case 'sms': {
      // SMS is single-purpose — first sentence, no greeting, hard-clamped.
      const tight = tightenForPush(sourceText);
      return {
        status: 'created',
        body: clamp(tight, max),
      };
    }

    case 'push': {
      const title = derivePushTitle(nodeLabel);
      const body = clamp(tightenForPush(sourceText), max);
      return {
        status: 'created',
        title,
        body,
      };
    }

    case 'whatsapp':
    case 'rcs':
    case 'msteams':
    default: {
      return {
        status: 'created',
        body: clamp(sourceText, max),
      };
    }
  }
}
