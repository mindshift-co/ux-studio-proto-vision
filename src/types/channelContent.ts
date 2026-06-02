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

/* ── Composite blocks (newsletter-platform-style) ───────────── */

export interface HeroBlock extends EditableFields {
  type: 'hero';
  id: string;
  imageSrc: string;
  imageAlt: string;
  heading: string;
  subheading: string;
  ctaText: string;
  ctaUrl: string;
}

export interface HeaderNavBlock {
  type: 'headerNav';
  id: string;
  logoSrc: string;
  links: { label: string; url: string }[];
}

export interface FooterBlock {
  type: 'footer';
  id: string;
  logoSrc: string;
  tagline: string;
  unsubscribeText: string;
  socialLinks: { network: 'twitter' | 'instagram' | 'facebook' | 'linkedin'; url: string }[];
}

export interface ProductCardBlock extends EditableFields {
  type: 'productCard';
  id: string;
  imageSrc: string;
  title: string;
  price: string;
  ctaText: string;
  ctaUrl: string;
}

export interface ProductRecsBlock extends EditableFields {
  type: 'productRecs';
  id: string;
  heading: string;
  products: { imageSrc: string; title: string; price: string }[];
  joulePersonalized?: boolean;
}

export interface GalleryBlock {
  type: 'gallery';
  id: string;
  layout: '2x2' | '3x1';
  images: { src: string; alt: string }[];
}

export interface QuoteBlock extends EditableFields {
  type: 'quote';
  id: string;
  quote: string;
  attribution: string;
  avatarSrc?: string;
}

export interface VideoBlock {
  type: 'video';
  id: string;
  thumbnailSrc: string;
  heading: string;
  videoUrl: string;
}

export interface TwoColumnBlock {
  type: 'twoColumn';
  id: string;
  imageSrc: string;
  imageSide: 'left' | 'right';
  heading: string;
  body: string;
  ctaText?: string;
  ctaUrl?: string;
}

export type EmailBlock =
  | HeaderBlock
  | TextBlock
  | ImageBlock
  | ButtonBlock
  | DividerBlock
  | SpacerBlock
  | HeroBlock
  | HeaderNavBlock
  | FooterBlock
  | ProductCardBlock
  | ProductRecsBlock
  | GalleryBlock
  | QuoteBlock
  | VideoBlock
  | TwoColumnBlock;

/** Text-bearing blocks that can be marked as editable in the flow settings panel. */
export type EditableBlock = HeaderBlock | TextBlock | ButtonBlock | HeroBlock | ProductCardBlock | ProductRecsBlock | QuoteBlock;

/* ── Editable regions ────────────────────────────────────── */

export interface EditableRegion {
  editableId: string;
  label: string;
  value: string;
  maxLength?: number;
  fieldType: 'text' | 'textarea';
}
