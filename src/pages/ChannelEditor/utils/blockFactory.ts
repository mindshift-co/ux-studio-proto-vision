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

    case 'hero':
      return {
        type: 'hero',
        id,
        imageSrc: '',
        imageAlt: 'Hero image',
        heading: 'Big news',
        subheading: 'A short line that supports the headline.',
        ctaText: 'Shop now',
        ctaUrl: '#',
        ...overrides,
      } as EmailBlock;

    case 'headerNav':
      return {
        type: 'headerNav',
        id,
        logoSrc: '',
        links: [
          { label: 'Shop', url: '#' },
          { label: 'About', url: '#' },
          { label: 'Help', url: '#' },
        ],
        ...overrides,
      } as EmailBlock;

    case 'footer':
      return {
        type: 'footer',
        id,
        logoSrc: '',
        tagline: 'Made with care.',
        unsubscribeText: 'You\'re receiving this because you subscribed. Unsubscribe anytime.',
        socialLinks: [
          { network: 'instagram', url: '#' },
          { network: 'twitter', url: '#' },
          { network: 'facebook', url: '#' },
        ],
        ...overrides,
      } as EmailBlock;

    case 'productCard':
      return {
        type: 'productCard',
        id,
        imageSrc: '',
        title: 'Featured product',
        price: '$49',
        ctaText: 'Add to cart',
        ctaUrl: '#',
        ...overrides,
      } as EmailBlock;

    case 'productRecs':
      return {
        type: 'productRecs',
        id,
        heading: 'Picked for you',
        products: [
          { imageSrc: '', title: 'Linen tee', price: '$32' },
          { imageSrc: '', title: 'Wool socks', price: '$14' },
          { imageSrc: '', title: 'Canvas tote', price: '$28' },
        ],
        joulePersonalized: true,
        ...overrides,
      } as EmailBlock;

    case 'gallery':
      return {
        type: 'gallery',
        id,
        layout: '2x2',
        images: [
          { src: '', alt: 'Image 1' },
          { src: '', alt: 'Image 2' },
          { src: '', alt: 'Image 3' },
          { src: '', alt: 'Image 4' },
        ],
        ...overrides,
      } as EmailBlock;

    case 'quote':
      return {
        type: 'quote',
        id,
        quote: 'This changed how I work in the best possible way.',
        attribution: 'A happy customer',
        avatarSrc: '',
        ...overrides,
      } as EmailBlock;

    case 'video':
      return {
        type: 'video',
        id,
        thumbnailSrc: '',
        heading: 'Watch the 60-second tour',
        videoUrl: '#',
        ...overrides,
      } as EmailBlock;

    case 'twoColumn':
      return {
        type: 'twoColumn',
        id,
        imageSrc: '',
        imageSide: 'left',
        heading: 'Side-by-side',
        body: 'A short paragraph that pairs with the image.',
        ctaText: 'Learn more',
        ctaUrl: '#',
        ...overrides,
      } as EmailBlock;

    default:
      return { type: 'text', id, text: '' } as EmailBlock;
  }
}

export function getDefaultEmailBlocks(): EmailBlock[] {
  return [
    createBlock('headerNav'),
    createBlock('hero', {
      heading: 'Welcome to TechMart',
      subheading: 'Tools, tees and tiny things — handpicked for you.',
      ctaText: 'Start exploring',
      editable: true,
      editableId: 'hero-heading',
      editableLabel: 'Hero Heading',
    } as Partial<EmailBlock>),
    createBlock('text', {
      text: "We're glad you're here. Here's a small gift to get you started — use code WELCOME10 at checkout.",
      editable: true,
      editableId: 'body-text',
      editableLabel: 'Body Text',
    } as Partial<EmailBlock>),
    createBlock('productRecs', {
      heading: 'Picked for you',
      joulePersonalized: true,
      editable: true,
      editableId: 'recs-heading',
      editableLabel: 'Recommendations Heading',
    } as Partial<EmailBlock>),
    createBlock('footer'),
  ];
}
