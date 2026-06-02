import { useState } from 'react';
import { Icon } from '@ui5/webcomponents-react';
import type { MessageChannel, ChannelContent } from '@/types/node';
import ChannelInlinePreview from '@/components/ChannelPreview/ChannelInlinePreview';
import EditorSection from './EditorSection';
import './PreviewSection.css';

type DeviceMode = 'desktop' | 'mobile';

interface Props {
  channel: MessageChannel;
  content: ChannelContent;
}

const SHOW_DEVICE_TOGGLE: MessageChannel[] = ['email', 'msteams'];

export default function PreviewSection({ channel, content }: Props) {
  const [device, setDevice] = useState<DeviceMode>(channel === 'email' ? 'desktop' : 'mobile');
  const showToggle = SHOW_DEVICE_TOGGLE.includes(channel);

  return (
    <EditorSection
      title="Preview"
      noPadding
      headerRight={
        showToggle ? (
          <div className="previewDeviceToggle">
            <button
              className={`previewDeviceBtn ${device === 'mobile' ? 'previewDeviceBtnActive' : ''}`}
              onClick={() => setDevice('mobile')}
              type="button"
            >
              <Icon name="iphone" />
              Mobile
            </button>
            <button
              className={`previewDeviceBtn ${device === 'desktop' ? 'previewDeviceBtnActive' : ''}`}
              onClick={() => setDevice('desktop')}
              type="button"
            >
              <Icon name="laptop" />
              Desktop
            </button>
          </div>
        ) : null
      }
    >
      <div className={`previewSectionBody previewSectionBody--${device}`}>
        <div className="previewSectionScale">
          <ChannelInlinePreview channel={channel} content={content} size="full" />
        </div>
      </div>
    </EditorSection>
  );
}
