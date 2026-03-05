import { Icon } from '@ui5/webcomponents-react';
import type { FlowNodeData } from '@/types/flow';
import type { SendMessageNodeConfig } from '@/types/node';
import { CHANNEL_META } from '@/utils/channelMeta';
import { migrateSendMessageConfig } from '@/utils/migrateConfig';
import BaseNode from './BaseNode';

export default function SendMessageNode({ id, data }: { id: string; data: FlowNodeData }) {
  const rawConfig = data.config;
  const config: SendMessageNodeConfig =
    'enabledChannels' in rawConfig
      ? (rawConfig as SendMessageNodeConfig)
      : migrateSendMessageConfig(rawConfig);

  const channels = config.enabledChannels;
  const hasSource = !!config.sourceText.trim();

  return (
    <BaseNode
      id={id}
      data={data}
      icon="email"
      accentColor="#256f3a"
      extraContent={
        <div className="sendMessageExtra">
          {!hasSource && channels.length === 0 && (
            <span className="channelBadge" style={{ background: '#f5f6f7', color: 'var(--sapContent_LabelColor)' }}>
              No content
            </span>
          )}
          {channels.length > 0 && (
            <div className="channelBadgeRow">
              {channels.map((ch) => {
                const meta = CHANNEL_META[ch];
                const content = config.channelContents[ch];
                const isCreated = content?.status === 'created';
                return (
                  <span
                    key={ch}
                    className="channelBadge"
                    style={{
                      background: isCreated
                        ? `color-mix(in srgb, ${meta.color} 12%, transparent)`
                        : '#f5f6f7',
                      color: isCreated ? meta.color : 'var(--sapContent_LabelColor)',
                    }}
                  >
                    <Icon name={meta.icon} style={{ fontSize: '0.55rem' }} />
                    {meta.label}
                    {/* {isCreated && <span className="channelCheckmark">&#10003;</span>} */}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      }
    />
  );
}
