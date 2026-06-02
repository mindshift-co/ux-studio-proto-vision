import { Icon } from '@ui5/webcomponents-react';
import { useAppStore } from '@/store/appStore';
import type { MessageChannel, ChannelContent } from '@/types/node';
import type { EmailBlock } from '@/types/channelContent';
import { CHANNEL_META } from '@/utils/channelMeta';
import EmailLivePreview from '@/pages/ChannelEditor/editors/EmailLivePreview';
import '@/pages/MessagePreview/MessagePreview.css';
import './ChannelInlinePreview.css';

interface Props {
  channel: MessageChannel;
  content: ChannelContent | undefined;
  /** 'compact' clamps the preview to fit a 320px right-rail; 'full' lets it grow naturally. */
  size?: 'compact' | 'full';
}

function placeholderText(channel: MessageChannel, kind: 'subject' | 'title' | 'body'): string {
  if (kind === 'subject') return 'No subject yet';
  if (kind === 'title') return 'No title yet';
  return `Tap "Adapt for ${CHANNEL_META[channel].label}" to draft`;
}

export default function ChannelInlinePreview({ channel, content, size = 'compact' }: Props) {
  const companyName = useAppStore((s) => s.brand.companyName);
  const meta = CHANNEL_META[channel];

  const sizeClass = `channelInlinePreview--${size}`;

  switch (channel) {
    case 'email': {
      const subject = content?.subject || placeholderText('email', 'subject');
      const blocks = content?.blocks as EmailBlock[] | undefined;
      const body = content?.body || placeholderText('email', 'body');

      return (
        <div className={`channelInlinePreview channelInlinePreview--email ${sizeClass}`}>
          <div className="emailClientFrame">
            <div className="emailClientHeader">
              <div className="emailClientAvatar">{companyName.charAt(0)}</div>
              <div className="emailClientHeaderText">
                <div className="emailClientFromLine">
                  <strong>{companyName}</strong>
                  <span className="emailClientTimestamp">9:41 AM</span>
                </div>
                <div className="emailClientSubject">{subject}</div>
              </div>
            </div>
            <div className="emailClientBody">
              {blocks && blocks.length > 0 ? (
                <EmailLivePreview subject="" blocks={blocks} />
              ) : (
                <div className="emailClientBodyText">{body}</div>
              )}
            </div>
          </div>
        </div>
      );
    }

    case 'sms': {
      const body = content?.body || placeholderText('sms', 'body');
      return (
        <div className="channelInlinePreview channelInlinePreview--sms">
          <div className="smsPreviewFrame">
            <div className="smsPreviewHeader">
              <Icon name="iphone" />
              <span>{companyName}</span>
              <span className="smsPreviewTimestamp">now</span>
            </div>
            <div className="smsPreviewBubble">{body}</div>
          </div>
        </div>
      );
    }

    case 'push': {
      const title = content?.title || content?.subject || placeholderText('push', 'title');
      const body = content?.body || placeholderText('push', 'body');
      return (
        <div className="channelInlinePreview channelInlinePreview--push">
          <div className="pushPreviewFrame">
            <div className="pushPreviewIcon" style={{ background: meta.color }}>
              <Icon name="bell" />
            </div>
            <div className="pushPreviewBody">
              <div className="pushPreviewMeta">
                <span className="pushPreviewApp">{companyName.toUpperCase()}</span>
                <span className="pushPreviewTimestamp">now</span>
              </div>
              <div className="pushPreviewTitle">{title}</div>
              <div className="pushPreviewText">{body}</div>
            </div>
          </div>
        </div>
      );
    }

    case 'whatsapp': {
      const body = content?.body || placeholderText('whatsapp', 'body');
      return (
        <div className="channelInlinePreview channelInlinePreview--whatsapp">
          <div className="whatsappPreviewFrame">
            <div className="whatsappPreviewHeader">
              <div className="whatsappPreviewAvatar" style={{ background: meta.color }}>
                {companyName.charAt(0)}
              </div>
              <span>{companyName}</span>
            </div>
            <div className="whatsappPreviewBubble">{body}</div>
          </div>
        </div>
      );
    }

    case 'msteams': {
      const body = content?.body || placeholderText('msteams', 'body');
      return (
        <div className="channelInlinePreview channelInlinePreview--teams">
          <div className="teamsPreviewFrame">
            <div className="teamsPreviewHeader">
              <div className="teamsPreviewAvatar" style={{ background: meta.color }}>
                {companyName.charAt(0)}
              </div>
              <div>
                <div className="teamsPreviewSender">{companyName}</div>
                <div className="teamsPreviewChannel">General</div>
              </div>
            </div>
            <div className="teamsPreviewBody">{body}</div>
          </div>
        </div>
      );
    }

    case 'rcs':
    default: {
      const body = content?.body || placeholderText(channel, 'body');
      return (
        <div className="channelInlinePreview channelInlinePreview--rcs">
          <div className="rcsPreviewFrame">
            <div className="rcsPreviewHeader">
              <Icon name="iphone" />
              <span>{companyName}</span>
              <span className="rcsBadge">RCS</span>
            </div>
            <div className="rcsPreviewBubble">{body}</div>
          </div>
        </div>
      );
    }
  }
}
