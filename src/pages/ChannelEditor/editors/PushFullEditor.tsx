import type { ChannelContent } from '@/types/node';
import { Field, FormSection, TextInput, TextAreaInput } from '../components/formPrimitives';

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
    <>
      <FormSection title="Notification">
        <Field
          label="Title"
          helper={
            <span className={title.length > TITLE_MAX ? 'formFieldOver' : ''}>
              {title.length} / {TITLE_MAX}
            </span>
          }
        >
          <TextInput
            value={title}
            onChange={(v) => onChange({ title: v })}
            placeholder="Notification title…"
          />
        </Field>
        <Field
          label="Body"
          helper={
            <span className={body.length > BODY_MAX ? 'formFieldOver' : ''}>
              {body.length} / {BODY_MAX}
            </span>
          }
        >
          <TextAreaInput
            value={body}
            onChange={(v) => onChange({ body: v })}
            placeholder="Notification body…"
            rows={4}
          />
        </Field>
      </FormSection>
    </>
  );
}
