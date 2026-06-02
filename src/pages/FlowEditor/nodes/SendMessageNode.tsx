import { Icon } from '@ui5/webcomponents-react';
import type { FlowNodeData } from '@/types/flow';
import type { SendMessageNodeConfig } from '@/types/node';
import { CHANNEL_META } from '@/utils/channelMeta';
import { migrateSendMessageConfig } from '@/utils/migrateConfig';
import { useSimulationStore } from '@/store/simulationStore';
import BaseNode from './BaseNode';

export default function SendMessageNode({ id, data }: { id: string; data: FlowNodeData }) {
  const rawConfig = data.config;
  const config: SendMessageNodeConfig =
    'enabledChannels' in rawConfig
      ? (rawConfig as SendMessageNodeConfig)
      : migrateSendMessageConfig(rawConfig);

  const channels = config.enabledChannels;
  const hasSource = !!config.sourceText.trim();

  // When in simulation mode, highlight the active persona's preferred channel.
  const activeChannel = useSimulationStore((s) => s.activeChannel);
  const inSimulation = useSimulationStore((s) => s.status === 'running' || s.status === 'paused');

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
              Click to configure
            </span>
          )}
          {channels.length > 0 && (
            <div className="channelBadgeRow">
              {channels.map((ch) => {
                const meta = CHANNEL_META[ch];
                const content = config.channelContents[ch];
                const isCreated = content?.status === 'created';
                const isHighlighted = inSimulation && activeChannel === ch;

                const baseBg = isCreated
                  ? `color-mix(in srgb, ${meta.color} 12%, transparent)`
                  : '#f5f6f7';
                const baseColor = isCreated ? meta.color : 'var(--sapContent_LabelColor)';

                return (
                  <span
                    key={ch}
                    className={`channelBadge ${isHighlighted ? 'channelBadge--highlighted' : ''}`}
                    style={{
                      background: isHighlighted
                        ? `color-mix(in srgb, ${meta.color} 28%, white)`
                        : baseBg,
                      color: isHighlighted ? '#fff' : baseColor,
                      ...(isHighlighted && {
                        background: meta.color,
                        boxShadow: `0 0 0 2px color-mix(in srgb, ${meta.color} 35%, transparent)`,
                      }),
                    }}
                  >
                    <Icon name={meta.icon} style={{ fontSize: '0.55rem' }} />
                    {meta.label}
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
