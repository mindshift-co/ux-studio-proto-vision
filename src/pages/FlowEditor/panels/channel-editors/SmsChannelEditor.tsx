import { TextArea } from '@ui5/webcomponents-react';
import type { ChannelContent } from '@/types/node';
import { CHANNEL_META } from '@/utils/channelMeta';

interface Props {
  content: ChannelContent;
  onChange: (patch: Partial<ChannelContent>) => void;
}

export default function SmsChannelEditor({ content, onChange }: Props) {
  const maxLen = CHANNEL_META.sms.maxLength!;
  const charCount = content.body.length;
  const isOver = charCount > maxLen;
  const segments = Math.max(1, Math.ceil(charCount / maxLen));

  return (
    <div className="channelEditor">
      <div className="settingsField">
        <label>SMS Message</label>
        <TextArea
          value={content.body}
          onInput={(e: any) => onChange({ body: e.target.value })}
          placeholder="Customize the SMS version..."
          rows={3}
          growing
          style={{ width: '100%' }}
        />
        <div className={`charCount ${isOver ? 'over' : ''}`}>
          {charCount} / {maxLen} chars{isOver ? ` (${segments} segments)` : ''}
        </div>
      </div>

      <div className="previewCard">
        <div className="previewLabel">SMS Preview</div>
        <div className="smsBubble">
          {content.body || 'No content yet'}
        </div>
      </div>
    </div>
  );
}
