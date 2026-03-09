import { useState } from 'react';
import { Button, Icon } from '@ui5/webcomponents-react';
import type { FlowNode } from '@/types/flow';
import type { SendMessageNodeConfig, MessageChannel } from '@/types/node';
import { CHANNEL_META } from '@/utils/channelMeta';
import { useSimulationStore } from '@/store/simulationStore';
import '@/pages/MessagePreview/MessagePreview.css';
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

  const renderExpandedPreview = (channel: MessageChannel) => {
    const ch = config.channelContents?.[channel];
    if (!ch) return null;

    switch (channel) {
      case 'email':
        return (
          <div className="deviceFrameWrapper">
            <div className="browserFrame">
              <div className="browserBar">
                <div className="browserDot" style={{ background: '#ff5f57' }} />
                <div className="browserDot" style={{ background: '#ffbd2e' }} />
                <div className="browserDot" style={{ background: '#28c840' }} />
                <div className="browserUrlBar">mail.example.com</div>
              </div>
              <div className="browserContent" style={{ padding: '1.5rem' }}>
                <h3 style={{ margin: '0 0 0.5rem' }}>{ch.subject || 'No subject'}</h3>
                <p style={{ color: '#666', fontSize: '0.8125rem' }}>From: noreply@brand.com</p>
                <hr style={{ border: 'none', borderTop: '1px solid #eee', margin: '1rem 0' }} />
                <div style={{ fontSize: '0.875rem', lineHeight: 1.6 }}>{ch.body || 'No email body'}</div>
              </div>
            </div>
          </div>
        );
      case 'sms':
        return (
          <div className="deviceFrameWrapper">
            <div className="iphoneFrame">
              <div className="iphoneNotch" />
              <div className="iphoneScreen" style={{ padding: '3rem 1rem 1rem' }}>
                <div className="smsBubble" style={{ background: '#007aff', color: '#fff' }}>
                  {ch.body || 'No SMS content'}
                </div>
              </div>
            </div>
          </div>
        );
      case 'push':
        return (
          <div className="deviceFrameWrapper">
            <div className="iphoneFrame">
              <div className="iphoneNotch" />
              <div className="iphoneScreen" style={{ paddingTop: '3rem' }}>
                <div className="pushNotification">
                  <div className="pushIcon" style={{ background: '#e76500' }}>
                    <Icon name="bell" style={{ color: '#fff' }} />
                  </div>
                  <div className="pushContent">
                    <div className="pushApp">Your App</div>
                    <div className="pushTitle">{ch.title || ch.subject || 'Notification'}</div>
                    <div className="pushBody">{ch.body || 'No content'}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return (
          <div className="deviceFrameWrapper">
            <div className="smsFrame">
              <div className="smsBubble" style={{ background: CHANNEL_META[channel]?.color || '#007aff', color: '#fff' }}>
                {ch.body || `No ${CHANNEL_META[channel]?.label} content`}
              </div>
            </div>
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

      {expanded && (
        <div className="previewModalOverlay" onClick={() => setExpanded(false)}>
          <div className="previewModalContent" onClick={(e) => e.stopPropagation()}>
            <div className="previewModalHeader">
              <h3>{CHANNEL_META[currentChannel]?.label} Preview</h3>
              <Button design="Transparent" icon="decline" onClick={() => setExpanded(false)} />
            </div>
            {channels.length > 1 && (
              <div className="msgPreviewTabs" style={{ marginBottom: '1rem' }}>
                {channels.map((ch) => (
                  <button
                    key={ch}
                    className={`msgPreviewTab ${ch === currentChannel ? 'active' : ''}`}
                    onClick={() => setActiveChannel(ch)}
                  >
                    <Icon name={CHANNEL_META[ch]?.icon || 'email'} style={{ fontSize: '0.75rem' }} />
                    {CHANNEL_META[ch]?.label}
                  </button>
                ))}
              </div>
            )}
            <div className="previewModalBody">
              {renderExpandedPreview(currentChannel)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
