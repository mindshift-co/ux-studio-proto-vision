import { TextArea } from '@ui5/webcomponents-react';
import type { ChannelContent, MessageChannel } from '@/types/node';
import { CHANNEL_META } from '@/utils/channelMeta';

interface Props {
  channel: MessageChannel;
  content: ChannelContent;
  onChange: (patch: Partial<ChannelContent>) => void;
}

export default function GenericChannelEditor({ channel, content, onChange }: Props) {
  const meta = CHANNEL_META[channel];
  const maxLen = meta.maxLength;
  const charCount = content.body.length;
  const isOver = maxLen ? charCount > maxLen : false;

  return (
    <div className="channelEditor">
      <div className="settingsField">
        <label>{meta.label} Message</label>
        <TextArea
          value={content.body}
          onInput={(e: any) => onChange({ body: e.target.value })}
          placeholder={`Customize the ${meta.label} version...`}
          rows={4}
          growing
          style={{ width: '100%' }}
        />
        {maxLen != null && (
          <div className={`charCount ${isOver ? 'over' : ''}`}>
            {charCount} / {maxLen}
          </div>
        )}
      </div>

      <div className="previewCard">
        <div className="previewLabel">{meta.label} Preview</div>
        <div className="previewBody">{content.body || 'No content yet'}</div>
      </div>
    </div>
  );
}
