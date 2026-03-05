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

function isTextBearing(block: EmailBlock): block is EditableBlock {
  return block.type === 'header' || block.type === 'text' || block.type === 'button';
}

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
      ? block.editableLabel || (block.type === 'header' ? 'Heading' : block.type === 'button' ? 'Button Text' : 'Text Block')
      : block.editableLabel;
    onUpdate(block.id, { editable: isEditable, editableId, editableLabel } as Partial<EmailBlock>);
  };

  return (
    <div
      className={`blockCard ${block.type === 'divider' || block.type === 'spacer' ? 'blockCardCompact' : ''}`}
      draggable
      onDragStart={(e) => onDragStart(e, index)}
      onDragOver={(e) => onDragOver(e, index)}
      onDrop={(e) => onDrop(e, index)}
    >
      {/* Drag handle */}
      <div className="blockDragHandle" title="Drag to reorder">
        <Icon name="menu2" style={{ fontSize: '0.75rem', color: 'var(--sapContent_LabelColor)' }} />
      </div>

      {/* Block content area */}
      <div className="blockContent">
        <div className="blockTypeLabel">
          {block.type.charAt(0).toUpperCase() + block.type.slice(1)}
          {textBearing && block.editable && (
            <span className="blockEditableIndicator" title="Editable in flow settings">
              <Icon name="edit" style={{ fontSize: '0.625rem' }} />
            </span>
          )}
        </div>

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

        {block.type === 'divider' && (
          <div className="blockDividerPreview"><hr /></div>
        )}

        {block.type === 'spacer' && (
          <div className="blockSpacerPreview">
            <span>{block.height}px spacer</span>
          </div>
        )}

        {/* Editable label input (visible when editable) */}
        {textBearing && block.editable && (
          <input
            className="blockEditableLabelInput"
            value={block.editableLabel || ''}
            onChange={(e) => onUpdate(block.id, { editableLabel: e.target.value } as Partial<EmailBlock>)}
            placeholder="Field label in flow..."
          />
        )}
      </div>

      {/* Actions */}
      <div className="blockActions">
        {textBearing && (
          <button
            className={`blockActionBtn ${block.editable ? 'blockActionBtnActive' : ''}`}
            onClick={handleToggleEditable}
            title={block.editable ? 'Remove from flow settings' : 'Make editable in flow settings'}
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
