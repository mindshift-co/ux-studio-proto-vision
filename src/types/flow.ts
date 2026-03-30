import type { Node, Edge } from '@xyflow/react';
import type { FlowNodeType, NodeConfig } from './node';

export interface FlowNodeData {
  type: FlowNodeType;
  label: string;
  subtitle?: string;
  config: NodeConfig;
  [key: string]: unknown;
}

export type FlowNode = Node<FlowNodeData>;
export type FlowEdge = Edge<{ label?: string; backEdge?: boolean }>;

export type FlowStatus = 'draft' | 'active' | 'paused' | 'completed' | 'archived';
export type LineOfBusiness = 'Sales' | 'Service' | 'Commerce' | 'Marketing';

export interface EngagementFlow {
  id: string;
  name: string;
  description: string;
  lob: LineOfBusiness;
  status: FlowStatus;
  lastModified: string;
  createdAt: string;
  messagesSent: number;
  nodes: FlowNode[];
  edges: FlowEdge[];
  estimatedAudience?: number;
  openRate?: number;
  clickRate?: number;
  conversionRate?: number;
  walkthroughScenarios?: WalkthroughScenario[];
}

export interface WalkthroughStep {
  nodeIds: string[];     // one or more nodes covered by this step
  actor: string;
  actorAvatar: string;
  actorSystem: string;
  systemColor: string;
  narrative: string;
}

export interface WalkthroughScenario {
  id: string;
  title: string;
  subtitle: string;
  duration: string;
  steps: WalkthroughStep[];
}

export interface FlowTemplate {
  id: string;
  name: string;
  description: string;
  lob: LineOfBusiness;
  icon: string;
  nodes: FlowNode[];
  edges: FlowEdge[];
  estimatedAudience: number;
}

export interface TrendData {
  delta: number;
  direction: 'up' | 'down' | 'flat';
}

export interface FlowAnalytics {
  totalFlows: number;
  activeFlows: number;
  messagesSent: number;
  openRate: number;
  clickRate: number;
  conversionRate: number;
  recentActivity: { date: string; messages: number }[];
  trends: Record<string, TrendData>;
}
