import type { ChannelContent, MessageChannel } from '@/types/node';
import { CHANNEL_META } from '@/utils/channelMeta';
import { Field, FormSection, TextAreaInput } from '../components/formPrimitives';

interface Props {
  channel: MessageChannel;
  content: ChannelContent;
  onChange: (patch: Partial<ChannelContent>) => void;
}

export default function GenericFullEditor({ channel, content, onChange }: Props) {
  const meta = CHANNEL_META[channel];
  const maxLen = meta.maxLength;
  const charCount = content.body.length;
  const isOver = maxLen != null ? charCount > maxLen : false;

  return (
    <FormSection title="Message">
      <Field
        label={`${meta.label} body`}
        helper={
          maxLen != null ? (
            <span className={isOver ? 'formFieldOver' : ''}>
              {charCount} / {maxLen} characters
            </span>
          ) : undefined
        }
      >
        <TextAreaInput
          value={content.body}
          onChange={(v) => onChange({ body: v })}
          placeholder={`Write your ${meta.label} message…`}
          rows={8}
        />
      </Field>
    </FormSection>
  );
}
