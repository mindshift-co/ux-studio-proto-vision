import { Icon, Button, Input } from '@ui5/webcomponents-react';
import { useState } from 'react';
import { messageTemplates } from '@/mock/assetLibrary';
import { CHANNEL_META } from '@/utils/channelMeta';
import type { MessageChannel } from '@/types/node';

interface Props {
  onSelect: (template: { channel: MessageChannel; body: string; subject?: string; id: string }) => void;
  onClose: () => void;
}

export default function TemplatePickerDialog({ onSelect, onClose }: Props) {
  const [search, setSearch] = useState('');

  const filtered = messageTemplates.filter(
    (t) =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.channel.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="templatePickerOverlay" onClick={onClose}>
      <div className="templatePickerDialog" onClick={(e) => e.stopPropagation()}>
        <div className="templatePickerHeader">
          <h3>Select Template</h3>
          <Button design="Transparent" icon="decline" onClick={onClose} />
        </div>

        <div style={{ padding: '0.5rem 1rem 0' }}>
          <Input
            placeholder="Search templates..."
            icon={<Icon name="search" />}
            value={search}
            onInput={(e: any) => setSearch(e.target.value)}
            style={{ width: '100%' }}
          />
        </div>

        <div className="templatePickerBody">
          {filtered.map((tpl) => {
            const meta = CHANNEL_META[tpl.channel as MessageChannel];
            return (
              <div
                key={tpl.id}
                className="templateItem"
                onClick={() =>
                  onSelect({
                    channel: tpl.channel as MessageChannel,
                    body: tpl.body,
                    subject: tpl.subject,
                    id: tpl.id,
                  })
                }
              >
                <div
                  className="templateItemIcon"
                  style={{ background: `color-mix(in srgb, ${meta.color} 12%, transparent)` }}
                >
                  <Icon name={tpl.icon} style={{ color: meta.color, fontSize: '1rem' }} />
                </div>
                <div className="templateItemText">
                  <div className="templateItemName">{tpl.name}</div>
                  <div className="templateItemChannel">{meta.label}</div>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--sapContent_LabelColor)' }}>
              No templates found
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
