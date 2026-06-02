import { useState } from 'react';
import { Button, Icon, TabContainer, Tab } from '@ui5/webcomponents-react';
import type { MessageChannel, ChannelContent } from '@/types/node';
import type { EmailBlock } from '@/types/channelContent';
import { CHANNEL_META } from '@/utils/channelMeta';
import { useAppStore } from '@/store/appStore';
import EmailLivePreview from '@/pages/ChannelEditor/editors/EmailLivePreview';
import '@/pages/MessagePreview/MessagePreview.css';
import './ExpandablePreview.css';

type DeviceMode = 'desktop' | 'mobile';

interface Props {
  channel: MessageChannel;
  content: ChannelContent;
  open: boolean;
  onClose: () => void;
}

function getDefaultDevice(channel: MessageChannel): DeviceMode {
  if (channel === 'msteams') return 'desktop';
  if (channel === 'email') return 'desktop';
  return 'mobile';
}

function hasDeviceToggle(channel: MessageChannel): boolean {
  return channel === 'email';
}

function renderEmailBody(content: ChannelContent) {
  if (content.blocks && content.blocks.length > 0) {
    return (
      <EmailLivePreview
        subject={content.subject || ''}
        blocks={content.blocks as EmailBlock[]}
      />
    );
  }
  return (
    <>
      <h3 style={{ margin: '0 0 0.5rem' }}>{content.subject || 'No subject'}</h3>
      <p style={{ color: '#666', fontSize: '0.8125rem' }}>From: noreply@brand.com</p>
      <hr style={{ border: 'none', borderTop: '1px solid #eee', margin: '1rem 0' }} />
      <div style={{ fontSize: '0.875rem', lineHeight: 1.6 }}>{content.body || 'No email body'}</div>
    </>
  );
}

function renderPreview(channel: MessageChannel, content: ChannelContent, device: DeviceMode, companyName: string) {
  switch (channel) {
    case 'email':
      if (device === 'mobile') {
        return (
          <div className="deviceFrameWrapper">
            <div className="mobileFrameScaler">
              <div className="iphoneFrame">
                <div className="iphoneNotch" />
                <div className="iphoneScreen" style={{ padding: '3rem 0.75rem 1rem' }}>
                  <div style={{ padding: '1rem' }}>
                    {renderEmailBody(content)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      }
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
              {renderEmailBody(content)}
            </div>
          </div>
        </div>
      );

    case 'sms':
      return (
        <div className="deviceFrameWrapper">
          <div className="mobileFrameScaler">
            <div className="iphoneFrame">
              <div className="iphoneNotch" />
              <div className="iphoneScreen" style={{ padding: '3rem 1rem 1rem' }}>
                <div className="smsBubble" style={{ background: '#007aff', color: '#fff' }}>
                  {content.body || 'No SMS content'}
                </div>
              </div>
            </div>
          </div>
        </div>
      );

    case 'push':
      return (
        <div className="deviceFrameWrapper">
          <div className="mobileFrameScaler">
            <div className="iphoneFrame">
              <div className="iphoneNotch" />
              <div className="iphoneScreen" style={{ paddingTop: '3rem' }}>
                <div className="pushNotification">
                  <div className="pushIcon" style={{ background: '#e76500' }}>
                    <Icon name="bell" style={{ color: '#fff' }} />
                  </div>
                  <div className="pushContent">
                    <div className="pushApp">{companyName}</div>
                    <div className="pushTitle">{content.title || content.subject || 'Notification'}</div>
                    <div className="pushBody">{content.body || 'No content'}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      );

    case 'msteams':
      return (
        <div className="deviceFrameWrapper">
          <div className="browserFrame">
            <div className="browserBar">
              <div className="browserDot" style={{ background: '#ff5f57' }} />
              <div className="browserDot" style={{ background: '#ffbd2e' }} />
              <div className="browserDot" style={{ background: '#28c840' }} />
              <div className="browserUrlBar">teams.microsoft.com</div>
            </div>
            <div className="browserContent" style={{ padding: '1.5rem' }}>
              <div style={{ fontSize: '0.875rem', lineHeight: 1.6 }}>{content.body || 'No MS Teams content'}</div>
            </div>
          </div>
        </div>
      );

    default:
      return (
        <div className="deviceFrameWrapper">
          <div className="mobileFrameScaler">
            <div className="iphoneFrame">
              <div className="iphoneNotch" />
              <div className="iphoneScreen" style={{ padding: '3rem 1rem 1rem' }}>
                <div className="smsBubble" style={{ background: CHANNEL_META[channel]?.color || '#007aff', color: '#fff' }}>
                  {content.body || `No ${CHANNEL_META[channel]?.label} content`}
                </div>
              </div>
            </div>
          </div>
        </div>
      );
  }
}

export default function ExpandablePreview({ channel, content, open, onClose }: Props) {
  const [device, setDevice] = useState<DeviceMode>(() => getDefaultDevice(channel));
  const companyName = useAppStore((s) => s.brand.companyName);

  if (!open) return null;

  const handleTabSelect = (e: any) => {
    const tabText = e.detail?.tab?.getAttribute('text')?.toLowerCase() || '';
    if (tabText.includes('desktop')) setDevice('desktop');
    else if (tabText.includes('mobile')) setDevice('mobile');
  };

  return (
    <div className="previewModalOverlay" onClick={onClose}>
      <div className="previewModalContent" onClick={(e) => e.stopPropagation()}>
        <div className="previewModalHeader">
          <h3>{CHANNEL_META[channel]?.label} Preview</h3>
          <Button design="Transparent" icon="decline" onClick={onClose} />
        </div>

        {hasDeviceToggle(channel) && (
          <TabContainer onTabSelect={handleTabSelect} collapsed={false} tabLayout="Inline">
            <Tab text="Desktop" icon="laptop" selected={device === 'desktop'} />
            <Tab text="Mobile" icon="iphone" selected={device === 'mobile'} />
          </TabContainer>
        )}

        <div className="previewModalBody">
          {renderPreview(channel, content, device, companyName)}
        </div>
      </div>
    </div>
  );
}
