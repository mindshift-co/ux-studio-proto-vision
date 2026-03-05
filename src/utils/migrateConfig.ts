import type { SendMessageNodeConfig, MessageChannel, ChannelContent } from '@/types/node';

interface LegacySendMessageConfig {
  channel: 'email' | 'sms' | 'push' | 'whatsapp';
  subject?: string;
  templateName: string;
  previewText?: string;
}

function isLegacyConfig(config: unknown): config is LegacySendMessageConfig {
  return (
    typeof config === 'object' &&
    config !== null &&
    'channel' in config &&
    'templateName' in config &&
    !('enabledChannels' in config)
  );
}

export function migrateSendMessageConfig(config: unknown): SendMessageNodeConfig {
  if (!isLegacyConfig(config)) {
    return config as SendMessageNodeConfig;
  }

  const channel = config.channel as MessageChannel;
  const content: ChannelContent = {
    status: 'created',
    body: config.previewText || '',
    subject: config.subject,
  };

  return {
    nodeName: config.templateName || 'Untitled',
    sourceText: config.previewText || '',
    enabledChannels: [channel],
    channelContents: { [channel]: content },
  };
}
