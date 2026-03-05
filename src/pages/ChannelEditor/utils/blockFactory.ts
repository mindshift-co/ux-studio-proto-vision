import type { EmailBlock } from '@/types/channelContent';

let blockCounter = 0;

function nextId(): string {
  return `block-${Date.now()}-${++blockCounter}`;
}

export function createBlock(type: EmailBlock['type'], overrides?: Partial<EmailBlock>): EmailBlock {
  const id = nextId();

  switch (type) {
    case 'header':
      return { type: 'header', id, text: 'Heading', level: 1, ...overrides } as EmailBlock;
    case 'text':
      return { type: 'text', id, text: 'Write your content here...', ...overrides } as EmailBlock;
    case 'image':
      return { type: 'image', id, src: '', alt: 'Image', ...overrides } as EmailBlock;
    case 'button':
      return { type: 'button', id, text: 'Click Here', url: '#', variant: 'primary', ...overrides } as EmailBlock;
    case 'divider':
      return { type: 'divider', id, ...overrides } as EmailBlock;
    case 'spacer':
      return { type: 'spacer', id, height: 24, ...overrides } as EmailBlock;
    default:
      return { type: 'text', id, text: '' } as EmailBlock;
  }
}

export function getDefaultEmailBlocks(): EmailBlock[] {
  return [
    createBlock('header', { text: 'Welcome!', level: 1, editable: true, editableId: 'hero-heading', editableLabel: 'Hero Heading' }),
    createBlock('text', { text: 'Thank you for joining us. We are excited to have you on board.', editable: true, editableId: 'body-text', editableLabel: 'Body Text' }),
    createBlock('button', { text: 'Get Started', url: '#', editable: true, editableId: 'cta-button', editableLabel: 'CTA Button' }),
    createBlock('divider'),
    createBlock('text', { text: 'If you have any questions, feel free to reach out to our support team.' }),
  ];
}
