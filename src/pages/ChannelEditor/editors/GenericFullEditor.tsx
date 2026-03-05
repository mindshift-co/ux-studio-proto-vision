import { TextArea } from '@ui5/webcomponents-react';
import { Icon } from '@ui5/webcomponents-react';
import type { ChannelContent, MessageChannel } from '@/types/node';
import { CHANNEL_META } from '@/utils/channelMeta';

interface Props {
  channel: MessageChannel;
  content: ChannelContent;
  onChange: (patch: Partial<ChannelContent>) => void;
}

export default function GenericFullEditor({ channel, content, onChange }: Props) {
  const meta = CHANNEL_META[channel];
  const maxLen = meta.maxLength;
  const charCount = content.body.length;
  const isOver = maxLen ? charCount > maxLen : false;

  return (
    <div className="fullEditorLayout">
      {/* Left: editing */}
      <div className="fullEditorLeft">
        <div className="fullEditorSection">
          <label className="fullEditorLabel">{meta.label} Message</label>
          <TextArea
            value={content.body}
            onInput={(e: any) => onChange({ body: e.target.value })}
            placeholder={`Write your ${meta.label} message...`}
            rows={8}
            growing
            style={{ width: '100%' }}
          />
          {maxLen != null && (
            <div className="fullEditorMeta">
              <span className={`fullEditorCharCount ${isOver ? 'fullEditorCharOver' : ''}`}>
                {charCount} / {maxLen}
              </span>
            </div>
          )}
        </div>

        <div className="fullEditorHint">
          Body is automatically editable in flow settings.
        </div>
      </div>

      {/* Right: generic preview */}
      <div className="fullEditorRight">
        <div className="fullEditorPreviewHeader">
          <span className="fullEditorPreviewLabel">{meta.label} Preview</span>
        </div>
        <div className="fullEditorPreviewFrame">
          <div className="genericPreview">
            <div className="genericPreviewCard">
              <div className="genericPreviewHeader">
                <Icon name={meta.icon} style={{ color: meta.color, fontSize: '1.25rem' }} />
                <span style={{ fontWeight: 600 }}>{meta.label}</span>
              </div>
              <div className="genericPreviewBody">
                {content.body || `Your ${meta.label} message will appear here...`}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
