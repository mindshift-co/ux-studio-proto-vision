import type { ChannelContent } from '@/types/node';
import { CHANNEL_META } from '@/utils/channelMeta';
import { Field, FormSection, TextAreaInput } from '../components/formPrimitives';

interface Props {
  content: ChannelContent;
  onChange: (patch: Partial<ChannelContent>) => void;
}

export default function SmsFullEditor({ content, onChange }: Props) {
  const maxLen = CHANNEL_META.sms.maxLength!;
  const charCount = content.body.length;
  const isOver = charCount > maxLen;
  const segments = Math.max(1, Math.ceil(charCount / maxLen));

  const helper = (
    <span>
      <span className={isOver ? 'formFieldOver' : ''}>
        {charCount} / {maxLen} characters
      </span>
      {segments > 1 && <span className="formFieldSegments"> · {segments} segments</span>}
    </span>
  );

  return (
    <FormSection title="Message">
      <Field
        label="SMS body"
        helper={helper}
        helperTooltip="Carriers count Unicode characters; long messages are split into segments."
      >
        <TextAreaInput
          value={content.body}
          onChange={(v) => onChange({ body: v })}
          placeholder="Write your SMS message…"
          rows={6}
        />
      </Field>
    </FormSection>
  );
}
