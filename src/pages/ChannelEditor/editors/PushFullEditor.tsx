import { Input, TextArea } from '@ui5/webcomponents-react';
import type { ChannelContent } from '@/types/node';

interface Props {
  content: ChannelContent;
  onChange: (patch: Partial<ChannelContent>) => void;
}

const TITLE_MAX = 50;
const BODY_MAX = 178;

export default function PushFullEditor({ content, onChange }: Props) {
  const title = content.title || '';
  const body = content.body || '';

  return (
    <div className="fullEditorLayout">
      {/* Left: editing */}
      <div className="fullEditorLeft">
        <div className="fullEditorSection">
          <label className="fullEditorLabel">Title</label>
          <Input
            value={title}
            onInput={(e: any) => onChange({ title: e.target.value })}
            placeholder="Notification title..."
            style={{ width: '100%' }}
          />
          <div className="fullEditorMeta">
            <span className={`fullEditorCharCount ${title.length > TITLE_MAX ? 'fullEditorCharOver' : ''}`}>
              {title.length} / {TITLE_MAX}
            </span>
          </div>
        </div>

        <div className="fullEditorSection">
          <label className="fullEditorLabel">Body</label>
          <TextArea
            value={body}
            onInput={(e: any) => onChange({ body: e.target.value })}
            placeholder="Notification body..."
            rows={4}
            growing
            style={{ width: '100%' }}
          />
          <div className="fullEditorMeta">
            <span className={`fullEditorCharCount ${body.length > BODY_MAX ? 'fullEditorCharOver' : ''}`}>
              {body.length} / {BODY_MAX}
            </span>
          </div>
        </div>

        <div className="fullEditorHint">
          Title and body are automatically editable in flow settings.
        </div>
      </div>

      {/* Right: push preview */}
      <div className="fullEditorRight">
        <div className="fullEditorPreviewHeader">
          <span className="fullEditorPreviewLabel">Push Preview</span>
        </div>
        <div className="fullEditorPreviewFrame">
          <div className="pushPreview">
            <div className="pushNotification">
              <div className="pushNotifIcon">&#9900;</div>
              <div className="pushNotifContent">
                <div className="pushNotifApp">Your App</div>
                <div className="pushNotifTitle">{title || 'Notification title'}</div>
                <div className="pushNotifBody">{body || 'Notification body text...'}</div>
              </div>
              <div className="pushNotifTime">now</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
