import type { FlowNodeType, MessageChannel } from './node';

export type { MessageChannel };

/* ── Message Templates ───────────────────────────────────── */

export interface MessageTemplate {
  id: string;
  name: string;
  channel: MessageChannel;
  subject?: string;
  body: string;
  icon: string;
}

/* ── Landing Page Templates ──────────────────────────────── */

export type LandingPageType = 'form' | 'info' | 'promo';

export interface LandingPageTemplate {
  id: string;
  name: string;
  pageType: LandingPageType;
  description: string;
  icon: string;
}

/* ── Media Assets ────────────────────────────────────────── */

export type MediaType = 'image' | 'video' | 'document';

export interface MediaAsset {
  id: string;
  filename: string;
  url: string;
  mediaType: MediaType;
  fileSize: string;
  icon: string;
}

/* ── Flow Snippets ───────────────────────────────────────── */

export interface SnippetNodeDef {
  type: FlowNodeType;
  label: string;
  offsetX: number;
  offsetY: number;
  config?: Record<string, unknown>;
}

export interface SnippetEdgeDef {
  sourceIndex: number;
  targetIndex: number;
}

export interface FlowSnippet {
  id: string;
  name: string;
  description: string;
  icon: string;
  nodes: SnippetNodeDef[];
  edges: SnippetEdgeDef[];
}
