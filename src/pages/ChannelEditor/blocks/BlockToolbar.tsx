import { Icon } from '@ui5/webcomponents-react';
import type { EmailBlock } from '@/types/channelContent';

interface Props {
  onAddBlock: (type: EmailBlock['type']) => void;
}

interface BlockOption {
  type: EmailBlock['type'];
  icon: string;
  label: string;
}

interface BlockGroup {
  title: string;
  blocks: BlockOption[];
}

const BLOCK_GROUPS: BlockGroup[] = [
  {
    title: 'Layout',
    blocks: [
      { type: 'headerNav', icon: 'header', label: 'Header' },
      { type: 'hero', icon: 'image-viewer', label: 'Hero' },
      { type: 'twoColumn', icon: 'multiselect-all', label: 'Two-column' },
      { type: 'divider', icon: 'border', label: 'Divider' },
      { type: 'spacer', icon: 'resize-vertical', label: 'Spacer' },
      { type: 'footer', icon: 'lateness', label: 'Footer' },
    ],
  },
  {
    title: 'Content',
    blocks: [
      { type: 'header', icon: 'heading-1', label: 'Heading' },
      { type: 'text', icon: 'text-formatting', label: 'Text' },
      { type: 'image', icon: 'picture', label: 'Image' },
      { type: 'gallery', icon: 'sys-add-photo', label: 'Gallery' },
      { type: 'video', icon: 'video', label: 'Video' },
      { type: 'quote', icon: 'comment', label: 'Quote' },
      { type: 'button', icon: 'action', label: 'Button' },
    ],
  },
  {
    title: 'Commerce',
    blocks: [
      { type: 'productCard', icon: 'product', label: 'Product card' },
      { type: 'productRecs', icon: 'sales-quote', label: 'Recommendations' },
    ],
  },
];

export default function BlockToolbar({ onAddBlock }: Props) {
  return (
    <div className="blockToolbar">
      <span className="blockToolbarLabel">Add Block</span>
      <div className="blockToolbarGroups">
        {BLOCK_GROUPS.map((group) => (
          <div key={group.title} className="blockToolbarGroup">
            <div className="blockToolbarGroupTitle">{group.title}</div>
            <div className="blockToolbarButtons">
              {group.blocks.map((bt) => (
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
        ))}
      </div>
    </div>
  );
}
