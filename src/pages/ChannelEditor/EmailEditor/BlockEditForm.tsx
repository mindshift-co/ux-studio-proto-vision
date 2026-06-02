import type { EmailBlock } from '@/types/channelContent';
import {
  Field,
  FormSection,
  TextInput,
  TextAreaInput,
  PlainSelect,
  ColorSelect,
  CheckboxList,
  SaveBlockButton,
} from '../components/formPrimitives';

interface Props {
  block: EmailBlock;
  onUpdate: (patch: Partial<EmailBlock>) => void;
}

const BG_COLORS = [
  { value: 'white', label: 'White', color: '#ffffff' },
  { value: 'soft-grey', label: 'Soft grey', color: '#f4f5f7' },
  { value: 'brand', label: 'Brand', color: '#0070f2' },
  { value: 'accent', label: 'Accent', color: '#7800a3' },
];

const STYLE_SETS = [
  { value: 'default', label: 'Default · Brand', color: '#0070f2' },
  { value: 'minimal', label: 'Minimal · Mono', color: '#1d2d3e' },
  { value: 'warm', label: 'Warm · Berry', color: '#a45e00' },
  { value: 'fresh', label: 'Fresh · Mint', color: '#256f3a' },
];

const HEADING_LEVELS = [
  { value: '1', label: 'H1 · Largest' },
  { value: '2', label: 'H2 · Section' },
  { value: '3', label: 'H3 · Subsection' },
];

const BUTTON_VARIANTS = [
  { value: 'primary', label: 'Primary' },
  { value: 'secondary', label: 'Secondary' },
  { value: 'link', label: 'Link' },
];

const TWO_COL_SIDES = [
  { value: 'left', label: 'Image left, text right' },
  { value: 'right', label: 'Text left, image right' },
];

const GALLERY_LAYOUTS = [
  { value: '2x2', label: '2 × 2 grid' },
  { value: '3x1', label: '3 × 1 row' },
];

/* ─── Per-block forms ─────────────────────────────────────────────────── */

function HeaderNavForm({ block, onUpdate }: { block: Extract<EmailBlock, { type: 'headerNav' }>; onUpdate: Props['onUpdate'] }) {
  return (
    <>
      <FormSection title="Branding">
        <Field label="Logo URL" optional>
          <TextInput
            value={block.logoSrc}
            onChange={(v) => onUpdate({ logoSrc: v } as Partial<EmailBlock>)}
            placeholder="https://…"
          />
        </Field>
      </FormSection>
      <FormSection title="Navigation">
        <Field label="Links" helper="Comma-separated; up to 5.">
          <TextInput
            value={block.links.map((l) => l.label).join(', ')}
            onChange={(v) => {
              const labels = v.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 5);
              onUpdate({ links: labels.map((label) => ({ label, url: '#' })) } as Partial<EmailBlock>);
            }}
            placeholder="Shop, About, Help"
          />
        </Field>
      </FormSection>
    </>
  );
}

function HeroForm({ block, onUpdate }: { block: Extract<EmailBlock, { type: 'hero' }>; onUpdate: Props['onUpdate'] }) {
  return (
    <>
      <FormSection title="Styling">
        <Field label="Brand Studio style set">
          <ColorSelect
            value="default"
            options={STYLE_SETS}
            onChange={() => {}}
          />
        </Field>
        <Field label="Background image URL" optional>
          <TextInput
            value={block.imageSrc}
            onChange={(v) => onUpdate({ imageSrc: v } as Partial<EmailBlock>)}
            placeholder="https://…"
          />
        </Field>
      </FormSection>

      <FormSection title="Content">
        <Field label="Heading">
          <TextInput
            value={block.heading}
            onChange={(v) => onUpdate({ heading: v } as Partial<EmailBlock>)}
            placeholder="Your headline"
          />
        </Field>
        <Field label="Subheading">
          <TextAreaInput
            value={block.subheading}
            onChange={(v) => onUpdate({ subheading: v } as Partial<EmailBlock>)}
            placeholder="A short supporting line"
            rows={2}
          />
        </Field>
        <Field label="Call-to-action label">
          <TextInput
            value={block.ctaText}
            onChange={(v) => onUpdate({ ctaText: v } as Partial<EmailBlock>)}
            placeholder="Shop now"
          />
        </Field>
        <Field label="Call-to-action URL" size="narrow">
          <TextInput
            value={block.ctaUrl}
            onChange={(v) => onUpdate({ ctaUrl: v } as Partial<EmailBlock>)}
            placeholder="https://…"
          />
        </Field>
      </FormSection>
      <SaveBlockButton />
    </>
  );
}

function HeaderForm({ block, onUpdate }: { block: Extract<EmailBlock, { type: 'header' }>; onUpdate: Props['onUpdate'] }) {
  return (
    <>
      <FormSection title="Styling">
        <Field label="Heading level" size="narrow">
          <PlainSelect
            value={String(block.level)}
            options={HEADING_LEVELS}
            onChange={(v) => onUpdate({ level: Number(v) } as Partial<EmailBlock>)}
          />
        </Field>
      </FormSection>
      <FormSection title="Content">
        <Field label="Heading text">
          <TextInput
            value={block.text}
            onChange={(v) => onUpdate({ text: v } as Partial<EmailBlock>)}
            placeholder="Your heading"
          />
        </Field>
      </FormSection>
    </>
  );
}

function TextForm({ block, onUpdate }: { block: Extract<EmailBlock, { type: 'text' }>; onUpdate: Props['onUpdate'] }) {
  return (
    <FormSection title="Content">
      <Field label="Body text">
        <TextAreaInput
          value={block.text}
          onChange={(v) => onUpdate({ text: v } as Partial<EmailBlock>)}
          placeholder="Write your content here…"
          rows={5}
        />
      </Field>
    </FormSection>
  );
}

function ImageForm({ block, onUpdate }: { block: Extract<EmailBlock, { type: 'image' }>; onUpdate: Props['onUpdate'] }) {
  return (
    <>
      <FormSection title="Source">
        <Field label="Image URL">
          <TextInput
            value={block.src}
            onChange={(v) => onUpdate({ src: v } as Partial<EmailBlock>)}
            placeholder="https://…"
          />
        </Field>
        <Field label="Alt text" helper="Used by screen readers and when the image fails to load.">
          <TextInput
            value={block.alt}
            onChange={(v) => onUpdate({ alt: v } as Partial<EmailBlock>)}
            placeholder="Describe the image"
          />
        </Field>
      </FormSection>
    </>
  );
}

function ButtonForm({ block, onUpdate }: { block: Extract<EmailBlock, { type: 'button' }>; onUpdate: Props['onUpdate'] }) {
  return (
    <>
      <FormSection title="Styling">
        <Field label="Variant" size="narrow">
          <PlainSelect
            value={block.variant ?? 'primary'}
            options={BUTTON_VARIANTS}
            onChange={(v) => onUpdate({ variant: v as 'primary' | 'secondary' | 'link' } as Partial<EmailBlock>)}
          />
        </Field>
      </FormSection>
      <FormSection title="Content">
        <Field label="Label">
          <TextInput
            value={block.text}
            onChange={(v) => onUpdate({ text: v } as Partial<EmailBlock>)}
            placeholder="Button label"
          />
        </Field>
        <Field label="URL">
          <TextInput
            value={block.url}
            onChange={(v) => onUpdate({ url: v } as Partial<EmailBlock>)}
            placeholder="https://…"
          />
        </Field>
      </FormSection>
    </>
  );
}

function DividerForm() {
  return (
    <FormSection title="Divider">
      <p className="formField" style={{ fontSize: '0.8125rem', color: 'var(--sapContent_LabelColor)' }}>
        A horizontal rule separating blocks. No options.
      </p>
    </FormSection>
  );
}

function SpacerForm({ block, onUpdate }: { block: Extract<EmailBlock, { type: 'spacer' }>; onUpdate: Props['onUpdate'] }) {
  return (
    <FormSection title="Spacing">
      <Field label="Height (px)" size="narrow">
        <TextInput
          value={String(block.height)}
          onChange={(v) => onUpdate({ height: Number(v) || 0 } as Partial<EmailBlock>)}
          placeholder="24"
        />
      </Field>
    </FormSection>
  );
}

function FooterForm({ block, onUpdate }: { block: Extract<EmailBlock, { type: 'footer' }>; onUpdate: Props['onUpdate'] }) {
  return (
    <>
      <FormSection title="Branding">
        <Field label="Logo URL" optional>
          <TextInput
            value={block.logoSrc}
            onChange={(v) => onUpdate({ logoSrc: v } as Partial<EmailBlock>)}
            placeholder="https://…"
          />
        </Field>
        <Field label="Tagline">
          <TextInput
            value={block.tagline}
            onChange={(v) => onUpdate({ tagline: v } as Partial<EmailBlock>)}
            placeholder="Made with care."
          />
        </Field>
      </FormSection>
      <FormSection title="Compliance">
        <Field label="Unsubscribe text" helper="Required by most email regulations.">
          <TextAreaInput
            value={block.unsubscribeText}
            onChange={(v) => onUpdate({ unsubscribeText: v } as Partial<EmailBlock>)}
            rows={2}
          />
        </Field>
      </FormSection>
    </>
  );
}

function ProductCardForm({ block, onUpdate }: { block: Extract<EmailBlock, { type: 'productCard' }>; onUpdate: Props['onUpdate'] }) {
  return (
    <>
      <FormSection title="Product">
        <Field label="Image URL" optional>
          <TextInput
            value={block.imageSrc}
            onChange={(v) => onUpdate({ imageSrc: v } as Partial<EmailBlock>)}
            placeholder="https://…"
          />
        </Field>
        <Field label="Title">
          <TextInput
            value={block.title}
            onChange={(v) => onUpdate({ title: v } as Partial<EmailBlock>)}
            placeholder="Product name"
          />
        </Field>
        <Field label="Price" size="narrow">
          <TextInput
            value={block.price}
            onChange={(v) => onUpdate({ price: v } as Partial<EmailBlock>)}
            placeholder="$49"
          />
        </Field>
      </FormSection>
      <FormSection title="Call-to-action">
        <Field label="Label">
          <TextInput
            value={block.ctaText}
            onChange={(v) => onUpdate({ ctaText: v } as Partial<EmailBlock>)}
            placeholder="Add to cart"
          />
        </Field>
        <Field label="URL">
          <TextInput
            value={block.ctaUrl}
            onChange={(v) => onUpdate({ ctaUrl: v } as Partial<EmailBlock>)}
            placeholder="https://…"
          />
        </Field>
      </FormSection>
      <SaveBlockButton />
    </>
  );
}

function ProductRecsForm({ block, onUpdate }: { block: Extract<EmailBlock, { type: 'productRecs' }>; onUpdate: Props['onUpdate'] }) {
  const elementValues = {
    image: true,
    category: true,
    description: true,
    salePrice: true,
    originalPrice: false,
    title: true,
    button: true,
  };
  return (
    <>
      <FormSection title="Styling">
        <Field label="Brand Studio style set">
          <ColorSelect value="default" options={STYLE_SETS} onChange={() => {}} />
        </Field>
        <Field label="Background color">
          <ColorSelect value="white" options={BG_COLORS} onChange={() => {}} />
        </Field>
      </FormSection>
      <FormSection title="Block elements">
        <CheckboxList
          items={[
            { key: 'image', label: 'Product image' },
            { key: 'category', label: 'Product category name' },
            { key: 'description', label: 'Description' },
            { key: 'salePrice', label: 'Sale price' },
            { key: 'originalPrice', label: 'Original price (strikethrough)' },
            { key: 'title', label: 'Title' },
            { key: 'button', label: 'Button' },
          ]}
          values={elementValues}
          onChange={() => {
            /* element toggling is mock for the demo — visual checkbox state only */
          }}
        />
      </FormSection>
      <FormSection title="Content">
        <Field label="Section heading">
          <TextInput
            value={block.heading}
            onChange={(v) => onUpdate({ heading: v } as Partial<EmailBlock>)}
            placeholder="Picked for you"
          />
        </Field>
        {block.products.map((p, i) => (
          <Field key={i} label={`Product #${i + 1}`}>
            <TextInput
              value={p.title}
              onChange={(v) => {
                const next = block.products.map((pp, idx) => (idx === i ? { ...pp, title: v } : pp));
                onUpdate({ products: next } as Partial<EmailBlock>);
              }}
              placeholder="Product name"
            />
          </Field>
        ))}
      </FormSection>
      <SaveBlockButton />
    </>
  );
}

function GalleryForm({ block, onUpdate }: { block: Extract<EmailBlock, { type: 'gallery' }>; onUpdate: Props['onUpdate'] }) {
  return (
    <>
      <FormSection title="Layout">
        <Field label="Grid">
          <PlainSelect
            value={block.layout}
            options={GALLERY_LAYOUTS}
            onChange={(v) => onUpdate({ layout: v as '2x2' | '3x1' } as Partial<EmailBlock>)}
          />
        </Field>
      </FormSection>
      <FormSection title="Images">
        {block.images.map((img, i) => (
          <Field key={i} label={`Image ${i + 1} URL`} optional>
            <TextInput
              value={img.src}
              onChange={(v) => {
                const next = block.images.map((im, idx) => (idx === i ? { ...im, src: v } : im));
                onUpdate({ images: next } as Partial<EmailBlock>);
              }}
              placeholder="https://…"
            />
          </Field>
        ))}
      </FormSection>
    </>
  );
}

function QuoteForm({ block, onUpdate }: { block: Extract<EmailBlock, { type: 'quote' }>; onUpdate: Props['onUpdate'] }) {
  return (
    <>
      <FormSection title="Quote">
        <Field label="Quote text">
          <TextAreaInput
            value={block.quote}
            onChange={(v) => onUpdate({ quote: v } as Partial<EmailBlock>)}
            rows={3}
          />
        </Field>
        <Field label="Attribution">
          <TextInput
            value={block.attribution}
            onChange={(v) => onUpdate({ attribution: v } as Partial<EmailBlock>)}
            placeholder="A happy customer"
          />
        </Field>
        <Field label="Avatar URL" optional>
          <TextInput
            value={block.avatarSrc ?? ''}
            onChange={(v) => onUpdate({ avatarSrc: v } as Partial<EmailBlock>)}
            placeholder="https://…"
          />
        </Field>
      </FormSection>
    </>
  );
}

function VideoForm({ block, onUpdate }: { block: Extract<EmailBlock, { type: 'video' }>; onUpdate: Props['onUpdate'] }) {
  return (
    <>
      <FormSection title="Video">
        <Field label="Heading">
          <TextInput
            value={block.heading}
            onChange={(v) => onUpdate({ heading: v } as Partial<EmailBlock>)}
            placeholder="Watch the 60-second tour"
          />
        </Field>
        <Field label="Thumbnail URL" optional>
          <TextInput
            value={block.thumbnailSrc}
            onChange={(v) => onUpdate({ thumbnailSrc: v } as Partial<EmailBlock>)}
            placeholder="https://…"
          />
        </Field>
        <Field label="Video URL">
          <TextInput
            value={block.videoUrl}
            onChange={(v) => onUpdate({ videoUrl: v } as Partial<EmailBlock>)}
            placeholder="https://…"
          />
        </Field>
      </FormSection>
    </>
  );
}

function TwoColumnForm({ block, onUpdate }: { block: Extract<EmailBlock, { type: 'twoColumn' }>; onUpdate: Props['onUpdate'] }) {
  return (
    <>
      <FormSection title="Layout">
        <Field label="Image side">
          <PlainSelect
            value={block.imageSide}
            options={TWO_COL_SIDES}
            onChange={(v) => onUpdate({ imageSide: v as 'left' | 'right' } as Partial<EmailBlock>)}
          />
        </Field>
        <Field label="Image URL" optional>
          <TextInput
            value={block.imageSrc}
            onChange={(v) => onUpdate({ imageSrc: v } as Partial<EmailBlock>)}
            placeholder="https://…"
          />
        </Field>
      </FormSection>
      <FormSection title="Content">
        <Field label="Heading">
          <TextInput
            value={block.heading}
            onChange={(v) => onUpdate({ heading: v } as Partial<EmailBlock>)}
          />
        </Field>
        <Field label="Body">
          <TextAreaInput
            value={block.body}
            onChange={(v) => onUpdate({ body: v } as Partial<EmailBlock>)}
            rows={3}
          />
        </Field>
        <Field label="Call-to-action label" optional>
          <TextInput
            value={block.ctaText ?? ''}
            onChange={(v) => onUpdate({ ctaText: v } as Partial<EmailBlock>)}
            placeholder="Learn more"
          />
        </Field>
      </FormSection>
    </>
  );
}

/* ─── Dispatcher ─────────────────────────────────────────────────────── */

export default function BlockEditForm({ block, onUpdate }: Props) {
  switch (block.type) {
    case 'headerNav': return <HeaderNavForm block={block} onUpdate={onUpdate} />;
    case 'header': return <HeaderForm block={block} onUpdate={onUpdate} />;
    case 'hero': return <HeroForm block={block} onUpdate={onUpdate} />;
    case 'text': return <TextForm block={block} onUpdate={onUpdate} />;
    case 'image': return <ImageForm block={block} onUpdate={onUpdate} />;
    case 'button': return <ButtonForm block={block} onUpdate={onUpdate} />;
    case 'divider': return <DividerForm />;
    case 'spacer': return <SpacerForm block={block} onUpdate={onUpdate} />;
    case 'footer': return <FooterForm block={block} onUpdate={onUpdate} />;
    case 'productCard': return <ProductCardForm block={block} onUpdate={onUpdate} />;
    case 'productRecs': return <ProductRecsForm block={block} onUpdate={onUpdate} />;
    case 'gallery': return <GalleryForm block={block} onUpdate={onUpdate} />;
    case 'quote': return <QuoteForm block={block} onUpdate={onUpdate} />;
    case 'video': return <VideoForm block={block} onUpdate={onUpdate} />;
    case 'twoColumn': return <TwoColumnForm block={block} onUpdate={onUpdate} />;
    default:
      return null;
  }
}
