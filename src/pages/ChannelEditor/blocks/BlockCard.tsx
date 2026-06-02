import { Icon } from '@ui5/webcomponents-react';
import type { EmailBlock, EditableBlock } from '@/types/channelContent';
import './BlockCard.css';

interface Props {
  block: EmailBlock;
  index: number;
  onUpdate: (id: string, patch: Partial<EmailBlock>) => void;
  onDelete: (id: string) => void;
  onDragStart: (e: React.DragEvent, index: number) => void;
  onDragOver: (e: React.DragEvent, index: number) => void;
  onDrop: (e: React.DragEvent, index: number) => void;
}

const TEXT_BEARING: EmailBlock['type'][] = ['header', 'text', 'button', 'hero', 'productCard', 'productRecs', 'quote'];

function isTextBearing(block: EmailBlock): block is EditableBlock {
  return TEXT_BEARING.includes(block.type);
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

const BLOCK_ACCENT: Record<EmailBlock['type'], string> = {
  header: '#0070f2',
  text: '#5b738b',
  image: '#7800a3',
  button: '#0070f2',
  divider: '#bcc3ca',
  spacer: '#bcc3ca',
  hero: '#7800a3',
  headerNav: '#346187',
  footer: '#346187',
  productCard: '#256f3a',
  productRecs: '#256f3a',
  gallery: '#7800a3',
  quote: '#a45e00',
  video: '#a45e00',
  twoColumn: '#0070f2',
};

export default function BlockCard({
  block,
  index,
  onUpdate,
  onDelete,
  onDragStart,
  onDragOver,
  onDrop,
}: Props) {
  const textBearing = isTextBearing(block);

  const handleToggleEditable = () => {
    if (!textBearing) return;
    const isEditable = !block.editable;
    const editableId = isEditable
      ? block.editableId || `${block.type}-${block.id.slice(-6)}`
      : block.editableId;
    const editableLabel = isEditable
      ? block.editableLabel || BLOCK_LABELS[block.type]
      : block.editableLabel;
    onUpdate(block.id, { editable: isEditable, editableId, editableLabel } as Partial<EmailBlock>);
  };

  const isCompact = block.type === 'divider' || block.type === 'spacer';

  return (
    <div
      className={`blockCard ${isCompact ? 'blockCardCompact' : ''}`}
      style={{ borderLeftColor: BLOCK_ACCENT[block.type] }}
      draggable
      onDragStart={(e) => onDragStart(e, index)}
      onDragOver={(e) => onDragOver(e, index)}
      onDrop={(e) => onDrop(e, index)}
    >
      <div className="blockDragHandle" title="Drag to reorder">
        <Icon name="menu2" style={{ fontSize: '0.75rem', color: 'var(--sapContent_LabelColor)' }} />
      </div>

      <div className="blockContent">
        <div className="blockTypeLabel">
          {BLOCK_LABELS[block.type]}
          {textBearing && (block as EditableBlock).editable && (
            <span className="blockEditableIndicator" title="Editable in flow settings">
              <Icon name="edit" style={{ fontSize: '0.625rem' }} />
            </span>
          )}
          {block.type === 'productRecs' && (block as any).joulePersonalized && (
            <span className="blockJouleBadge" title="Personalized by Joule">
              <Icon name="da" style={{ fontSize: '0.625rem' }} />
              Joule
            </span>
          )}
        </div>

        {/* ─── Primitive blocks ────────────────────────────────── */}
        {block.type === 'header' && (
          <input
            className="blockInlineInput blockInlineHeading"
            value={block.text}
            onChange={(e) => onUpdate(block.id, { text: e.target.value } as Partial<EmailBlock>)}
            placeholder="Heading text..."
          />
        )}

        {block.type === 'text' && (
          <textarea
            className="blockInlineTextarea"
            value={block.text}
            onChange={(e) => onUpdate(block.id, { text: e.target.value } as Partial<EmailBlock>)}
            placeholder="Body text..."
            rows={2}
          />
        )}

        {block.type === 'image' && (
          <div className="blockImageInputs">
            <input
              className="blockInlineInput"
              value={block.src}
              onChange={(e) => onUpdate(block.id, { src: e.target.value } as Partial<EmailBlock>)}
              placeholder="Image URL..."
            />
            <input
              className="blockInlineInput blockInlineSmall"
              value={block.alt}
              onChange={(e) => onUpdate(block.id, { alt: e.target.value } as Partial<EmailBlock>)}
              placeholder="Alt text..."
            />
          </div>
        )}

        {block.type === 'button' && (
          <div className="blockButtonInputs">
            <input
              className="blockInlineInput"
              value={block.text}
              onChange={(e) => onUpdate(block.id, { text: e.target.value } as Partial<EmailBlock>)}
              placeholder="Button label..."
            />
            <input
              className="blockInlineInput blockInlineSmall"
              value={block.url}
              onChange={(e) => onUpdate(block.id, { url: e.target.value } as Partial<EmailBlock>)}
              placeholder="Button URL..."
            />
          </div>
        )}

        {block.type === 'divider' && <div className="blockDividerPreview"><hr /></div>}
        {block.type === 'spacer' && <div className="blockSpacerPreview"><span>{block.height}px spacer</span></div>}

        {/* ─── Composite blocks ────────────────────────────────── */}
        {block.type === 'hero' && (
          <div className="blockCompositeFields">
            <input
              className="blockInlineInput blockInlineHeading"
              value={block.heading}
              onChange={(e) => onUpdate(block.id, { heading: e.target.value } as Partial<EmailBlock>)}
              placeholder="Hero heading..."
            />
            <textarea
              className="blockInlineTextarea"
              value={block.subheading}
              onChange={(e) => onUpdate(block.id, { subheading: e.target.value } as Partial<EmailBlock>)}
              placeholder="Subheading..."
              rows={2}
            />
            <div className="blockButtonInputs">
              <input
                className="blockInlineInput"
                value={block.ctaText}
                onChange={(e) => onUpdate(block.id, { ctaText: e.target.value } as Partial<EmailBlock>)}
                placeholder="CTA label..."
              />
              <input
                className="blockInlineInput blockInlineSmall"
                value={block.imageSrc}
                onChange={(e) => onUpdate(block.id, { imageSrc: e.target.value } as Partial<EmailBlock>)}
                placeholder="Hero image URL (optional)"
              />
            </div>
          </div>
        )}

        {block.type === 'headerNav' && (
          <div className="blockCompositeFields">
            <input
              className="blockInlineInput blockInlineSmall"
              value={block.logoSrc}
              onChange={(e) => onUpdate(block.id, { logoSrc: e.target.value } as Partial<EmailBlock>)}
              placeholder="Logo URL (optional)"
            />
            <div className="blockHeaderLinksHint">{block.links.length} nav links</div>
          </div>
        )}

        {block.type === 'footer' && (
          <div className="blockCompositeFields">
            <input
              className="blockInlineInput"
              value={block.tagline}
              onChange={(e) => onUpdate(block.id, { tagline: e.target.value } as Partial<EmailBlock>)}
              placeholder="Tagline..."
            />
            <textarea
              className="blockInlineTextarea"
              value={block.unsubscribeText}
              onChange={(e) => onUpdate(block.id, { unsubscribeText: e.target.value } as Partial<EmailBlock>)}
              placeholder="Unsubscribe line..."
              rows={2}
            />
          </div>
        )}

        {block.type === 'productCard' && (
          <div className="blockCompositeFields">
            <input
              className="blockInlineInput"
              value={block.title}
              onChange={(e) => onUpdate(block.id, { title: e.target.value } as Partial<EmailBlock>)}
              placeholder="Product title..."
            />
            <div className="blockButtonInputs">
              <input
                className="blockInlineInput blockInlineSmall"
                value={block.price}
                onChange={(e) => onUpdate(block.id, { price: e.target.value } as Partial<EmailBlock>)}
                placeholder="$Price"
              />
              <input
                className="blockInlineInput"
                value={block.ctaText}
                onChange={(e) => onUpdate(block.id, { ctaText: e.target.value } as Partial<EmailBlock>)}
                placeholder="CTA label"
              />
            </div>
          </div>
        )}

        {block.type === 'productRecs' && (
          <div className="blockCompositeFields">
            <input
              className="blockInlineInput"
              value={block.heading}
              onChange={(e) => onUpdate(block.id, { heading: e.target.value } as Partial<EmailBlock>)}
              placeholder="Section heading..."
            />
            <div className="blockHeaderLinksHint">{block.products.length} products</div>
          </div>
        )}

        {block.type === 'gallery' && (
          <div className="blockHeaderLinksHint">
            {block.images.length} images · {block.layout}
          </div>
        )}

        {block.type === 'quote' && (
          <div className="blockCompositeFields">
            <textarea
              className="blockInlineTextarea"
              value={block.quote}
              onChange={(e) => onUpdate(block.id, { quote: e.target.value } as Partial<EmailBlock>)}
              placeholder="Quote..."
              rows={2}
            />
            <input
              className="blockInlineInput blockInlineSmall"
              value={block.attribution}
              onChange={(e) => onUpdate(block.id, { attribution: e.target.value } as Partial<EmailBlock>)}
              placeholder="Attribution..."
            />
          </div>
        )}

        {block.type === 'video' && (
          <div className="blockCompositeFields">
            <input
              className="blockInlineInput"
              value={block.heading}
              onChange={(e) => onUpdate(block.id, { heading: e.target.value } as Partial<EmailBlock>)}
              placeholder="Video heading..."
            />
            <input
              className="blockInlineInput blockInlineSmall"
              value={block.thumbnailSrc}
              onChange={(e) => onUpdate(block.id, { thumbnailSrc: e.target.value } as Partial<EmailBlock>)}
              placeholder="Thumbnail URL"
            />
          </div>
        )}

        {block.type === 'twoColumn' && (
          <div className="blockCompositeFields">
            <input
              className="blockInlineInput blockInlineHeading"
              value={block.heading}
              onChange={(e) => onUpdate(block.id, { heading: e.target.value } as Partial<EmailBlock>)}
              placeholder="Heading..."
            />
            <textarea
              className="blockInlineTextarea"
              value={block.body}
              onChange={(e) => onUpdate(block.id, { body: e.target.value } as Partial<EmailBlock>)}
              placeholder="Body..."
              rows={2}
            />
          </div>
        )}

        {textBearing && (block as EditableBlock).editable && (
          <input
            className="blockEditableLabelInput"
            value={(block as EditableBlock).editableLabel || ''}
            onChange={(e) => onUpdate(block.id, { editableLabel: e.target.value } as Partial<EmailBlock>)}
            placeholder="Field label in flow..."
          />
        )}
      </div>

      <div className="blockActions">
        {textBearing && (
          <button
            className={`blockActionBtn ${(block as EditableBlock).editable ? 'blockActionBtnActive' : ''}`}
            onClick={handleToggleEditable}
            title={(block as EditableBlock).editable ? 'Remove from flow settings' : 'Make editable in flow settings'}
          >
            <Icon name="edit" style={{ fontSize: '0.75rem' }} />
          </button>
        )}
        <button
          className="blockActionBtn blockActionBtnDelete"
          onClick={() => onDelete(block.id)}
          title="Delete block"
        >
          <Icon name="delete" style={{ fontSize: '0.75rem' }} />
        </button>
      </div>
    </div>
  );
}
