import type { MessageChannel } from '@/types/node';

export interface ChannelMeta {
  label: string;
  icon: string;
  color: string;
  maxLength?: number;
}

export const CHANNEL_META: Record<MessageChannel, ChannelMeta> = {
  email: { label: 'Email', icon: 'email', color: '#256f3a' },
  sms: { label: 'SMS', icon: 'iphone', color: '#0070f2', maxLength: 160 },
  push: { label: 'Push', icon: 'bell', color: '#e76500', maxLength: 178 },
  whatsapp: { label: 'WhatsApp', icon: 'discussion', color: '#25d366', maxLength: 1024 },
  rcs: { label: 'RCS', icon: 'chat', color: '#4285f4', maxLength: 8000 },
  msteams: { label: 'MS Teams', icon: 'collaborate', color: '#6264a7' },
};

export const ALL_CHANNELS: MessageChannel[] = ['email', 'sms', 'push', 'whatsapp', 'rcs', 'msteams'];
