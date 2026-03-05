export type FlowNodeType =
  | 'trigger'
  | 'end'
  | 'sendMessage'
  | 'decision'
  | 'wait'
  | 'aiAssistant'
  | 'performAction';

/* ── Message channels ────────────────────────────────────── */

export type MessageChannel = 'email' | 'sms' | 'push' | 'whatsapp' | 'rcs' | 'msteams';

export type ChannelContentStatus = 'placeholder' | 'created';

export interface ChannelContent {
  status: ChannelContentStatus;
  body: string;
  subject?: string;
  linkedTemplateId?: string;
  blocks?: import('./channelContent').EmailBlock[];
  editableRegions?: import('./channelContent').EditableRegion[];
  title?: string;
}

/* ── Node configs ────────────────────────────────────────── */

export interface TriggerNodeConfig {
  event: string;
  description: string;
}

export interface SendMessageNodeConfig {
  nodeName: string;
  sourceText: string;
  enabledChannels: MessageChannel[];
  channelContents: Partial<Record<MessageChannel, ChannelContent>>;
  /** @deprecated kept for migration from legacy single-channel configs */
  channel?: 'email' | 'sms' | 'push' | 'whatsapp';
  subject?: string;
  templateName?: string;
  previewText?: string;
}

export interface DecisionNodeConfig {
  condition: string;
  metric?: string;
  yesLabel: string;
  noLabel: string;
}

export interface WaitNodeConfig {
  duration: number;
  unit: 'minutes' | 'hours' | 'days';
}

export interface AIAssistantNodeConfig {
  model: string;
  task: string;
  prompt?: string;
}

export interface PerformActionNodeConfig {
  actionType: string;
  description: string;
}

export interface EndNodeConfig {
  reason?: string;
}

export type NodeConfig =
  | TriggerNodeConfig
  | SendMessageNodeConfig
  | DecisionNodeConfig
  | WaitNodeConfig
  | AIAssistantNodeConfig
  | PerformActionNodeConfig
  | EndNodeConfig;
