import { useState, useEffect } from 'react';
import { Icon } from '@ui5/webcomponents-react';
import type { ChannelContent } from '@/types/node';
import type { EmailBlock } from '@/types/channelContent';
import EditorSection from '../sections/EditorSection';
import { createBlock, getDefaultEmailBlocks } from '../utils/blockFactory';
import type { CatalogItem } from './catalog';
import CatalogPanel from './CatalogPanel';
import EditPanel from './EditPanel';
import './EmailEditor.css';

interface Props {
  content: ChannelContent;
  onChange: (patch: Partial<ChannelContent>) => void;
}

type Mode = 'catalog' | 'edit';

export default function EmailEditor({ content, onChange }: Props) {
  const blocks: EmailBlock[] = content.blocks ?? [];
  const subject = content.subject ?? '';
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>(blocks.length > 0 ? 'edit' : 'catalog');

  // Seed default blocks once for a fresh node — preserving any existing subject.
  useEffect(() => {
    if (!content.blocks) {
      const seeded = getDefaultEmailBlocks();
      const patch: Partial<ChannelContent> = { blocks: seeded };
      if (!content.subject) patch.subject = 'Welcome!';
      onChange(patch);
      // After seeding, default to edit mode with the first block selected.
      setMode('edit');
      setSelectedId(seeded[0]?.id ?? null);
    } else if (selectedId === null && blocks.length > 0) {
      setSelectedId(blocks[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const writeBlocks = (next: EmailBlock[]) => onChange({ blocks: next });

  const handleAddFromCatalog = (item: CatalogItem) => {
    const newBlock = createBlock(item.type, item.overrides as any);
    const next = [...blocks, newBlock];
    writeBlocks(next);
    setSelectedId(newBlock.id);
    setMode('edit');
  };

  const handleSelect = (id: string) => {
    setSelectedId(id);
    setMode('edit');
  };

  const handleUpdateBlock = (id: string, patch: Partial<EmailBlock>) => {
    writeBlocks(
      blocks.map((b) => (b.id === id ? ({ ...b, ...patch } as EmailBlock) : b)),
    );
  };

  const handleDuplicate = (id: string) => {
    const idx = blocks.findIndex((b) => b.id === id);
    if (idx === -1) return;
    const original = blocks[idx];
    const dupe = createBlock(original.type, { ...original } as any);
    writeBlocks([...blocks.slice(0, idx + 1), dupe, ...blocks.slice(idx + 1)]);
    setSelectedId(dupe.id);
  };

  const handleMove = (id: string, dir: -1 | 1) => {
    const idx = blocks.findIndex((b) => b.id === id);
    if (idx === -1) return;
    const newIdx = idx + dir;
    if (newIdx < 0 || newIdx >= blocks.length) return;
    const next = [...blocks];
    [next[idx], next[newIdx]] = [next[newIdx], next[idx]];
    writeBlocks(next);
  };

  const handleDelete = (id: string) => {
    const idx = blocks.findIndex((b) => b.id === id);
    if (idx === -1) return;
    const next = blocks.filter((b) => b.id !== id);
    writeBlocks(next);
    // Move selection to neighbor or clear.
    const nextSelected = next[idx] ?? next[idx - 1] ?? null;
    setSelectedId(nextSelected?.id ?? null);
    if (next.length === 0) setMode('catalog');
  };

  const handleSubjectChange = (v: string) => onChange({ subject: v });

  const headerRight =
    mode === 'edit' ? (
      <button
        className="emailEditorBackBtn"
        type="button"
        onClick={() => setMode('catalog')}
      >
        <Icon name="add" />
        Add Block
      </button>
    ) : blocks.length > 0 ? (
      <button
        className="emailEditorBackBtn"
        type="button"
        onClick={() => setMode('edit')}
      >
        <Icon name="slim-arrow-left" />
        Back to editing
      </button>
    ) : null;

  return (
    <EditorSection
      title={mode === 'catalog' ? 'Add Content Blocks' : 'Edit Content'}
      headerRight={headerRight}
    >
      {mode === 'catalog' ? (
        <CatalogPanel onAdd={handleAddFromCatalog} />
      ) : (
        <EditPanel
          blocks={blocks}
          selectedId={selectedId}
          onSelect={handleSelect}
          onUpdateBlock={handleUpdateBlock}
          onDuplicate={handleDuplicate}
          onMoveUp={(id) => handleMove(id, -1)}
          onMoveDown={(id) => handleMove(id, 1)}
          onDelete={handleDelete}
          subject={subject}
          onSubjectChange={handleSubjectChange}
        />
      )}
    </EditorSection>
  );
}
