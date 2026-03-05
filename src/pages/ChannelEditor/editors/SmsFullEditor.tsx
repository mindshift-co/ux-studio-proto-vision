import { TextArea } from '@ui5/webcomponents-react';
import type { ChannelContent } from '@/types/node';
import { CHANNEL_META } from '@/utils/channelMeta';

interface Props {
  content: ChannelContent;
  onChange: (patch: Partial<ChannelContent>) => void;
}

export default function SmsFullEditor({ content, onChange }: Props) {
  const maxLen = CHANNEL_META.sms.maxLength!;
  const charCount = content.body.length;
  const isOver = charCount > maxLen;
  const segments = Math.max(1, Math.ceil(charCount / maxLen));

  return (
    <div className="fullEditorLayout">
      {/* Left: editing */}
      <div className="fullEditorLeft">
        <div className="fullEditorSection">
          <label className="fullEditorLabel">SMS Message</label>
          <TextArea
            value={content.body}
            onInput={(e: any) => onChange({ body: e.target.value })}
            placeholder="Write your SMS message..."
            rows={6}
            growing
            style={{ width: '100%' }}
          />
          <div className="fullEditorMeta">
            <span className={`fullEditorCharCount ${isOver ? 'fullEditorCharOver' : ''}`}>
              {charCount} / {maxLen} characters
            </span>
            {segments > 1 && (
              <span className="fullEditorSegments">{segments} segments</span>
            )}
          </div>
        </div>

        <div className="fullEditorHint">
          Body is automatically editable in flow settings.
        </div>
      </div>

      {/* Right: phone preview */}
      <div className="fullEditorRight">
        <div className="fullEditorPreviewHeader">
          <span className="fullEditorPreviewLabel">Phone Preview</span>
        </div>
        <div className="fullEditorPreviewFrame">
          <div className="phonePreview">
            <div className="phoneStatusBar">
              <span>9:41</span>
              <span className="phoneStatusIcons">&#9679;&#9679;&#9679;</span>
            </div>
            <div className="phoneTitle">Messages</div>
            <div className="phoneBody">
              <div className="smsBubbleFull">
                {content.body || 'Your SMS message will appear here...'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
