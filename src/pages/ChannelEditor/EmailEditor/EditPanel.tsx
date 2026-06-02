import { Icon } from '@ui5/webcomponents-react';
import type { EmailBlock } from '@/types/channelContent';
import BlockEditForm from './BlockEditForm';
import './EditPanel.css';

interface Props {
  blocks: EmailBlock[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onUpdateBlock: (id: string, patch: Partial<EmailBlock>) => void;
  onDuplicate: (id: string) => void;
  onMoveUp: (id: string) => void;
  onMoveDown: (id: string) => void;
  onDelete: (id: string) => void;
  /** Subject line for the email envelope (rendered above the block list as a fixed section). */
  subject: string;
  onSubjectChange: (v: string) => void;
}

const BLOCK_LABELS: Record<EmailBlock['type'], string> = {
  header: 'Heading',
  text: 'Text',
  image: 'Image',
  button: 'Button',
  divider: 'Divider',
  spacer: 'Spacer',
  hero: 'Hero',
  headerNav: 'Header',
  footer: 'Footer',
  productCard: 'Product card',
  productRecs: 'Recommendations',
  gallery: 'Gallery',
  quote: 'Quote',
  video: 'Video',
  twoColumn: 'Two-column',
};

function blockTitle(block: EmailBlock): string {
  switch (block.type) {
    case 'header': return block.text || BLOCK_LABELS.header;
    case 'text': return BLOCK_LABELS.text;
    case 'hero': return block.heading || BLOCK_LABELS.hero;
    case 'productCard': return block.title || BLOCK_LABELS.productCard;
    case 'productRecs': return block.heading || BLOCK_LABELS.productRecs;
    case 'quote': return BLOCK_LABELS.quote;
    case 'video': return block.heading || BLOCK_LABELS.video;
    case 'twoColumn': return block.heading || BLOCK_LABELS.twoColumn;
    case 'button': return block.text || BLOCK_LABELS.button;
    case 'headerNav': return BLOCK_LABELS.headerNav;
    case 'footer': return BLOCK_LABELS.footer;
    default: return BLOCK_LABELS[block.type] ?? 'Block';
  }
}

const BLOCK_ICONS: Record<EmailBlock['type'], string> = {
  header: 'heading-1',
  text: 'text-formatting',
  image: 'picture',
  button: 'action',
  divider: 'border',
  spacer: 'resize-vertical',
  hero: 'image-viewer',
  headerNav: 'header',
  footer: 'lateness',
  productCard: 'product',
  productRecs: 'sales-quote',
  gallery: 'sys-add-photo',
  quote: 'comment',
  video: 'video',
  twoColumn: 'multiselect-all',
};

export default function EditPanel({
  blocks,
  selectedId,
  onSelect,
  onUpdateBlock,
  onDuplicate,
  onMoveUp,
  onMoveDown,
  onDelete,
  subject,
  onSubjectChange,
}: Props) {
  return (
    <div className="editPanel">
      {/* Subject line — pinned above the accordion */}
      <div className="editPanelSubject">
        <label className="editPanelSubjectLabel">Subject line</label>
        <input
          type="text"
          className="editPanelSubjectInput"
          value={subject}
          onChange={(e) => onSubjectChange(e.target.value)}
          placeholder="Email subject line…"
        />
      </div>

      <div className="editPanelAccordion">
        {blocks.map((block, index) => {
          const isSelected = block.id === selectedId;
          return (
            <div
              key={block.id}
              className={`editPanelItem ${isSelected ? 'editPanelItemOpen' : ''}`}
            >
              <div
                className="editPanelItemHeader"
                role="button"
                tabIndex={0}
                onClick={() => onSelect(block.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelect(block.id);
                  }
                }}
              >
                <Icon
                  name={isSelected ? 'slim-arrow-down' : 'slim-arrow-right'}
                  className="editPanelItemChevron"
                />
                <Icon
                  name={BLOCK_ICONS[block.type]}
                  className="editPanelItemIcon"
                />
                <span className="editPanelItemTitle">{blockTitle(block)}</span>
                <span className="editPanelItemKind">{BLOCK_LABELS[block.type]}</span>
                {isSelected ? (
                  <span className="editPanelItemActions" onClick={(e) => e.stopPropagation()}>
                    <button
                      className="editPanelIconBtn"
                      title="Duplicate"
                      onClick={() => onDuplicate(block.id)}
                      type="button"
                    >
                      <Icon name="duplicate" />
                    </button>
                    <button
                      className="editPanelIconBtn"
                      title="Move up"
                      onClick={() => onMoveUp(block.id)}
                      disabled={index === 0}
                      type="button"
                    >
                      <Icon name="slim-arrow-up" />
                    </button>
                    <button
                      className="editPanelIconBtn"
                      title="Move down"
                      onClick={() => onMoveDown(block.id)}
                      disabled={index === blocks.length - 1}
                      type="button"
                    >
                      <Icon name="slim-arrow-down" />
                    </button>
                    <button
                      className="editPanelIconBtn editPanelIconBtnDanger"
                      title="Delete"
                      onClick={() => onDelete(block.id)}
                      type="button"
                    >
                      <Icon name="delete" />
                    </button>
                  </span>
                ) : (
                  <Icon name="locked" className="editPanelItemLock" />
                )}
              </div>
              {isSelected && (
                <div className="editPanelItemBody">
                  <BlockEditForm
                    block={block}
                    onUpdate={(patch) => onUpdateBlock(block.id, patch)}
                  />
                </div>
              )}
            </div>
          );
        })}
        {blocks.length === 0 && (
          <div className="editPanelEmpty">
            <Icon name="add" />
            <span>No blocks yet. Click <strong>Add Block</strong> to start.</span>
          </div>
        )}
      </div>
    </div>
  );
}
