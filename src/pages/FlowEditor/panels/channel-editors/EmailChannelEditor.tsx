import { Input, TextArea } from '@ui5/webcomponents-react';
import type { ChannelContent } from '@/types/node';

interface Props {
  content: ChannelContent;
  onChange: (patch: Partial<ChannelContent>) => void;
}

export default function EmailChannelEditor({ content, onChange }: Props) {
  return (
    <div className="channelEditor">
      <div className="settingsField">
        <label>Subject Line</label>
        <Input
          value={content.subject || ''}
          onInput={(e: any) => onChange({ subject: e.target.value })}
          placeholder="Email subject..."
          style={{ width: '100%' }}
        />
      </div>

      <div className="settingsField">
        <label>Email Body</label>
        <TextArea
          value={content.body}
          onInput={(e: any) => onChange({ body: e.target.value })}
          placeholder="Customize the email version..."
          rows={5}
          growing
          style={{ width: '100%' }}
        />
      </div>

      <div className="previewCard">
        <div className="previewLabel">Email Preview</div>
        {content.subject && <div className="previewSubject">{content.subject}</div>}
        <div className="previewBody">{content.body || 'No content yet'}</div>
      </div>
    </div>
  );
}
