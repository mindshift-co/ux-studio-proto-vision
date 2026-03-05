import type { EmailBlock, EditableRegion, EditableBlock } from '@/types/channelContent';
import type { ChannelContent, MessageChannel } from '@/types/node';

/** Returns true if the block type supports editable text. */
function isEditableBlock(block: EmailBlock): block is EditableBlock {
  return block.type === 'header' || block.type === 'text' || block.type === 'button';
}

/**
 * Extract editable regions from email blocks.
 * Only blocks with `editable: true` and an `editableId` are extracted.
 */
export function extractEditableRegionsFromBlocks(blocks: EmailBlock[]): EditableRegion[] {
  const regions: EditableRegion[] = [];

  for (const block of blocks) {
    if (!isEditableBlock(block) || !block.editable || !block.editableId) continue;

    regions.push({
      editableId: block.editableId,
      label: block.editableLabel || block.editableId,
      value: block.text,
      fieldType: block.type === 'text' ? 'textarea' : 'text',
    });
  }

  return regions;
}

/**
 * Extract editable regions from non-email channel content (SMS, Push, etc.).
 * These channels always expose their body (and title for push) as editable.
 */
export function extractEditableRegionsFromChannel(
  channel: MessageChannel,
  content: ChannelContent,
): EditableRegion[] {
  const regions: EditableRegion[] = [];

  if (channel === 'push' && content.title !== undefined) {
    regions.push({
      editableId: 'push-title',
      label: 'Title',
      value: content.title || '',
      maxLength: 50,
      fieldType: 'text',
    });
  }

  if (channel === 'email' && content.subject !== undefined) {
    regions.push({
      editableId: 'email-subject',
      label: 'Subject Line',
      value: content.subject || '',
      fieldType: 'text',
    });
  }

  // Add block-based editable regions for email
  if (channel === 'email' && content.blocks) {
    regions.push(...extractEditableRegionsFromBlocks(content.blocks));
  }

  // For non-email channels, expose body as editable by default
  if (channel !== 'email') {
    const maxLengths: Partial<Record<MessageChannel, number>> = {
      sms: 160,
      push: 178,
      whatsapp: 1024,
      rcs: 8000,
    };
    regions.push({
      editableId: `${channel}-body`,
      label: 'Body',
      value: content.body || '',
      maxLength: maxLengths[channel],
      fieldType: 'textarea',
    });
  }

  return content.editableRegions || regions;
}

/**
 * Sync an editable region value change back into the channel content.
 * Returns the updated content (immutably).
 */
export function syncEditableValueToContent(
  content: ChannelContent,
  channel: MessageChannel,
  editableId: string,
  newValue: string,
): ChannelContent {
  const updated = { ...content };

  // Sync to email subject
  if (editableId === 'email-subject') {
    updated.subject = newValue;
    return updated;
  }

  // Sync to push title
  if (editableId === 'push-title') {
    updated.title = newValue;
    return updated;
  }

  // Sync to channel body (sms-body, push-body, whatsapp-body, etc.)
  if (editableId === `${channel}-body`) {
    updated.body = newValue;
    return updated;
  }

  // Sync to email blocks
  if (content.blocks) {
    updated.blocks = content.blocks.map((block) => {
      if (
        (block.type === 'header' || block.type === 'text' || block.type === 'button') &&
        block.editableId === editableId
      ) {
        return { ...block, text: newValue };
      }
      return block;
    });
  }

  // Sync to editableRegions array
  if (updated.editableRegions) {
    updated.editableRegions = updated.editableRegions.map((r) =>
      r.editableId === editableId ? { ...r, value: newValue } : r,
    );
  }

  return updated;
}
