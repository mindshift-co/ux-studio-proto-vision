import type { FlowNodeType, MessageChannel } from './node';

/* ── Path discovery ─────────────────────────────────────── */

export interface BranchChoice {
  decisionNodeId: string;
  branch: 'yes' | 'no';
  label: string;
  reason: string;
}

export interface FlowPath {
  id: string;
  nodeIds: string[];
  edgeIds: string[];
  branchChoices: BranchChoice[];
}

/* ── Test personas ──────────────────────────────────────── */

export interface PersonaAttribute {
  key: string;
  value: string;
  displayLabel: string;
}

export interface TestPersona {
  id: string;
  name: string;
  description: string;
  avatar: string;
  pathId: string;
  attributes: PersonaAttribute[];
  preferredChannel: MessageChannel;
}

/* ── Coverage ───────────────────────────────────────────── */

export interface PathCoverage {
  pathId: string;
  validated: boolean;
  validatedNodeIds: string[];
}

/* ── Simulation runtime ─────────────────────────────────── */

export type SimulationStatus = 'idle' | 'running' | 'paused' | 'completed';

export interface StepExplanation {
  type: FlowNodeType;
  nodeId: string;
  title: string;
  description: string;
  branch?: { taken: 'yes' | 'no'; label: string; reason: string };
  channel?: MessageChannel;
}
