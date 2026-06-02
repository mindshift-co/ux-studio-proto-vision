import { useState, useCallback, useEffect } from 'react';
import { Input } from '@ui5/webcomponents-react';
import type { ChannelContent } from '@/types/node';
import type { EmailBlock } from '@/types/channelContent';
import { createBlock, getDefaultEmailBlocks } from '../utils/blockFactory';
import BlockToolbar from '../blocks/BlockToolbar';
import BlockCard from '../blocks/BlockCard';
import EmailLivePreview from './EmailLivePreview';
import './EmailBlockEditor.css';

interface Props {
  content: ChannelContent;
  onChange: (patch: Partial<ChannelContent>) => void;
}

export default function EmailBlockEditor({ content, onChange }: Props) {
  const blocks: EmailBlock[] = content.blocks || getDefaultEmailBlocks();
  const subject = content.subject || '';

  // Seed default blocks once for a fresh node — but never overwrite a subject
  // the user already typed. Run as an effect so we don't setState during render.
  useEffect(() => {
    if (!content.blocks) {
      const patch: Partial<ChannelContent> = { blocks };
      if (!content.subject) patch.subject = 'Welcome!';
      onChange(patch);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const updateBlocks = useCallback(
    (newBlocks: EmailBlock[]) => {
      onChange({ blocks: newBlocks });
    },
    [onChange],
  );

  const handleAddBlock = (type: EmailBlock['type']) => {
    const newBlock = createBlock(type);
    updateBlocks([...blocks, newBlock]);
  };

  const handleUpdateBlock = (id: string, patch: Partial<EmailBlock>) => {
    updateBlocks(
      blocks.map((b) => (b.id === id ? { ...b, ...patch } as EmailBlock : b)),
    );
  };

  const handleDeleteBlock = (id: string) => {
    updateBlocks(blocks.filter((b) => b.id !== id));
  };

  /* ── Drag-and-drop reorder ─────────────────────────────── */

  const handleDragStart = (_e: React.DragEvent, index: number) => {
    setDragIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, _index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (_e: React.DragEvent, toIndex: number) => {
    if (dragIndex === null || dragIndex === toIndex) {
      setDragIndex(null);
      return;
    }
    const reordered = [...blocks];
    const [moved] = reordered.splice(dragIndex, 1);
    reordered.splice(toIndex, 0, moved);
    updateBlocks(reordered);
    setDragIndex(null);
  };

  return (
    <div className="emailBlockEditor">
      {/* Left column: editing */}
      <div className="emailBlockEditorLeft">
        <div className="emailSubjectField">
          <label>Subject Line</label>
          <Input
            value={subject}
            onInput={(e: any) => onChange({ subject: e.target.value })}
            placeholder="Email subject..."
            style={{ width: '100%' }}
          />
        </div>

        <BlockToolbar onAddBlock={handleAddBlock} />

        <div className="emailBlockList">
          {blocks.map((block, i) => (
            <BlockCard
              key={block.id}
              block={block}
              index={i}
              onUpdate={handleUpdateBlock}
              onDelete={handleDeleteBlock}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
            />
          ))}
          {blocks.length === 0 && (
            <div className="emailBlockListEmpty">
              Click a block type above to start building your email.
            </div>
          )}
        </div>
      </div>

      {/* Right column: live preview */}
      <div className="emailBlockEditorRight">
        <EmailLivePreview subject={subject} blocks={blocks} />
      </div>
    </div>
  );
}
