import { useState } from 'react';
import { Button, Icon } from '@ui5/webcomponents-react';
import type { FlowNode } from '@/types/flow';
import type { SendMessageNodeConfig, MessageChannel } from '@/types/node';
import { CHANNEL_META } from '@/utils/channelMeta';
import { useSimulationStore } from '@/store/simulationStore';
import ExpandablePreview from '@/components/ExpandablePreview/ExpandablePreview';
import './MessagePreviewPane.css';

interface Props {
  node: FlowNode;
}

export default function MessagePreviewPane({ node }: Props) {
  const activeChannel = useSimulationStore((s) => s.activeChannel);
  const setActiveChannel = useSimulationStore((s) => s.setActiveChannel);
  const [expanded, setExpanded] = useState(false);

  const config = node.data.config as SendMessageNodeConfig;
  const channels = config.enabledChannels || ['email'];
  const currentChannel = activeChannel && channels.includes(activeChannel) ? activeChannel : channels[0];
  const content = config.channelContents?.[currentChannel];

  const renderCompactPreview = (channel: MessageChannel) => {
    const ch = config.channelContents?.[channel];
    if (!ch) return <div className="stepDescription">No content configured for {CHANNEL_META[channel]?.label}.</div>;

    switch (channel) {
      case 'email':
        return (
          <div className="compactEmail">
            <div className="compactEmailHeader">
              <div className="compactEmailSubject">{ch.subject || 'No subject'}</div>
              <div className="compactEmailFrom">noreply@brand.com</div>
            </div>
            <div className="compactEmailBody">{ch.body || 'No email body'}</div>
          </div>
        );
      case 'sms':
        return (
          <div className="compactSms">
            <div className="compactSmsBubble">{ch.body || 'No SMS content'}</div>
          </div>
        );
      case 'push':
        return (
          <div className="compactPush">
            <div className="compactPushIcon" style={{ background: '#e76500' }}>
              <Icon name="bell" style={{ fontSize: '0.875rem', color: '#fff' }} />
            </div>
            <div className="compactPushContent">
              <div className="compactPushApp">Your App</div>
              <div className="compactPushTitle">{ch.title || ch.subject || 'Notification'}</div>
              <div className="compactPushBody">{ch.body || 'No content'}</div>
            </div>
          </div>
        );
      default:
        return (
          <div className="compactSms">
            <div className="compactSmsBubble">{ch.body || `No ${CHANNEL_META[channel]?.label} content`}</div>
          </div>
        );
    }
  };

  return (
    <div className="msgPreviewCompact">
      {channels.length > 1 && (
        <div className="msgPreviewTabs">
          {channels.map((ch) => (
            <button
              key={ch}
              className={`msgPreviewTab ${ch === currentChannel ? 'active' : ''}`}
              onClick={() => setActiveChannel(ch)}
            >
              <Icon name={CHANNEL_META[ch]?.icon || 'email'} style={{ fontSize: '0.75rem', color: ch === currentChannel ? CHANNEL_META[ch]?.color : undefined }} />
              {CHANNEL_META[ch]?.label}
            </button>
          ))}
        </div>
      )}

      {renderCompactPreview(currentChannel)}

      <div className="msgExpandBtn">
        <Button design="Transparent" icon="resize" onClick={() => setExpanded(true)}>
          Expand Preview
        </Button>
      </div>

      {expanded && content && (
        <ExpandablePreview
          channel={currentChannel}
          content={content}
          open={true}
          onClose={() => setExpanded(false)}
        />
      )}
    </div>
  );
}
