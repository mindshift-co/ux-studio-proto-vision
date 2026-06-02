import type { EmailBlock } from '@/types/channelContent';

export interface CatalogItem {
  /** Block type to instantiate via createBlock(). */
  type: EmailBlock['type'];
  /** Display label on the catalog card. */
  label: string;
  /** Short description shown in the card (optional). */
  description?: string;
  /** Programmatic thumbnail variant — picks the visual treatment. */
  thumbnail: 'header' | 'hero' | 'text' | 'image' | 'gallery' | 'video' | 'quote' | 'button' | 'twoColumn' | 'productCard' | 'productRecs' | 'divider' | 'spacer' | 'footer';
  /** Optional pre-baked overrides applied via createBlock(type, overrides). */
  overrides?: Record<string, unknown>;
}

export interface CatalogCategory {
  id: string;
  title: string;
  /** Empty-state placeholder copy when items[] is empty. */
  emptyState?: string;
  items: CatalogItem[];
}

export const CATALOG_CATEGORIES: CatalogCategory[] = [
  {
    id: 'headers',
    title: 'Headers',
    items: [
      { type: 'headerNav', label: 'Logo + nav', description: 'Brand mark with horizontal navigation links.', thumbnail: 'header' },
      { type: 'header', label: 'Plain heading', description: 'A single heading line for section breaks.', thumbnail: 'text', overrides: { level: 1 } },
    ],
  },
  {
    id: 'text-image',
    title: 'Text & image blocks',
    items: [
      { type: 'text', label: 'Paragraph', description: 'A single block of body copy.', thumbnail: 'text' },
      { type: 'image', label: 'Image', description: 'Single image, full width.', thumbnail: 'image' },
      { type: 'gallery', label: 'Gallery', description: '2×2 or 3-up grid of images.', thumbnail: 'gallery' },
      { type: 'twoColumn', label: 'Two-column', description: 'Image and text side by side.', thumbnail: 'twoColumn' },
      { type: 'quote', label: 'Quote', description: 'Customer quote with attribution.', thumbnail: 'quote' },
      { type: 'video', label: 'Video', description: 'Thumbnail with play overlay.', thumbnail: 'video' },
    ],
  },
  {
    id: 'promotions',
    title: 'Promotions & banners',
    items: [
      { type: 'hero', label: 'Hero banner', description: 'Full-width image with headline + CTA.', thumbnail: 'hero' },
      { type: 'button', label: 'CTA button', description: 'Standalone call-to-action.', thumbnail: 'button' },
    ],
  },
  {
    id: 'products',
    title: 'Products & recommendations',
    items: [
      { type: 'productCard', label: 'Product card', description: 'Single product with image, price and CTA.', thumbnail: 'productCard' },
      { type: 'productRecs', label: 'Recommendations (3-up)', description: 'Joule-personalised picks for the customer.', thumbnail: 'productRecs' },
    ],
  },
  {
    id: 'default',
    title: 'Default blocks',
    items: [
      { type: 'divider', label: 'Divider', description: 'Horizontal rule between blocks.', thumbnail: 'divider' },
      { type: 'spacer', label: 'Spacer', description: 'Vertical breathing room.', thumbnail: 'spacer' },
    ],
  },
  {
    id: 'saved',
    title: 'Saved blocks',
    emptyState: 'No saved blocks yet. Save any block as reusable to find it here.',
    items: [],
  },
  {
    id: 'custom-html',
    title: 'Custom HTML blocks',
    emptyState: 'Drop in raw HTML for advanced layouts. Coming soon.',
    items: [],
  },
  {
    id: 'footer',
    title: 'Footer',
    items: [
      { type: 'footer', label: 'Footer', description: 'Logo, social links, unsubscribe.', thumbnail: 'footer' },
    ],
  },
];
