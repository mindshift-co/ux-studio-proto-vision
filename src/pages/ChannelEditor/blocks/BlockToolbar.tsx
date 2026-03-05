import { Icon } from '@ui5/webcomponents-react';
import type { EmailBlock } from '@/types/channelContent';

interface Props {
  onAddBlock: (type: EmailBlock['type']) => void;
}

const blockTypes: { type: EmailBlock['type']; icon: string; label: string }[] = [
  { type: 'header', icon: 'header', label: 'Heading' },
  { type: 'text', icon: 'text-formatting', label: 'Text' },
  { type: 'image', icon: 'picture', label: 'Image' },
  { type: 'button', icon: 'action', label: 'Button' },
  { type: 'divider', icon: 'border-bottom', label: 'Divider' },
  { type: 'spacer', icon: 'resize-vertical', label: 'Spacer' },
];

export default function BlockToolbar({ onAddBlock }: Props) {
  return (
    <div className="blockToolbar">
      <span className="blockToolbarLabel">Add Block</span>
      <div className="blockToolbarButtons">
        {blockTypes.map((bt) => (
          <button
            key={bt.type}
            className="blockToolbarBtn"
            onClick={() => onAddBlock(bt.type)}
            title={bt.label}
          >
            <Icon name={bt.icon} style={{ fontSize: '0.875rem' }} />
            <span>{bt.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
