/* ── Email block types ────────────────────────────────────── */

interface EditableFields {
  editable?: boolean;
  editableId?: string;
  editableLabel?: string;
}

export interface HeaderBlock extends EditableFields {
  type: 'header';
  id: string;
  text: string;
  level: 1 | 2 | 3;
}

export interface TextBlock extends EditableFields {
  type: 'text';
  id: string;
  text: string;
}

export interface ImageBlock {
  type: 'image';
  id: string;
  src: string;
  alt: string;
  width?: number;
}

export interface ButtonBlock extends EditableFields {
  type: 'button';
  id: string;
  text: string;
  url: string;
  variant?: 'primary' | 'secondary' | 'link';
}

export interface DividerBlock {
  type: 'divider';
  id: string;
}

export interface SpacerBlock {
  type: 'spacer';
  id: string;
  height: number;
}

export type EmailBlock =
  | HeaderBlock
  | TextBlock
  | ImageBlock
  | ButtonBlock
  | DividerBlock
  | SpacerBlock;

/** Text-bearing blocks that can be marked as editable in the flow settings panel. */
export type EditableBlock = HeaderBlock | TextBlock | ButtonBlock;

/* ── Editable regions ────────────────────────────────────── */

export interface EditableRegion {
  editableId: string;
  label: string;
  value: string;
  maxLength?: number;
  fieldType: 'text' | 'textarea';
}
