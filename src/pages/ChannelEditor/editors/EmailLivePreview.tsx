import type { EmailBlock } from '@/types/channelContent';

interface Props {
  subject: string;
  blocks: EmailBlock[];
}

export default function EmailLivePreview({ subject, blocks }: Props) {
  return (
    <div className="emailPreview">
      <div className="emailPreviewHeader">
        <span className="emailPreviewLabel">Live Preview</span>
      </div>
      <div className="emailPreviewFrame">
        <div className="emailPreviewEnvelope">
          {/* Subject bar */}
          <div className="emailPreviewSubject">
            <strong>{subject || 'No subject'}</strong>
          </div>

          {/* Body */}
          <div className="emailPreviewBody">
            {blocks.length === 0 && (
              <div className="emailPreviewEmpty">Add blocks to see a preview</div>
            )}
            {blocks.map((block) => {
              switch (block.type) {
                case 'header': {
                  const HeadingTag = block.level === 1 ? 'h1' : block.level === 2 ? 'h2' : 'h3';
                  return (
                    <HeadingTag key={block.id} className="emailPreviewHeading">
                      {block.text || 'Heading'}
                    </HeadingTag>
                  );
                }
                case 'text':
                  return (
                    <p key={block.id} className="emailPreviewText">
                      {block.text || 'Text block'}
                    </p>
                  );
                case 'image':
                  return (
                    <div key={block.id} className="emailPreviewImage">
                      {block.src ? (
                        <img
                          src={block.src}
                          alt={block.alt}
                          style={{ maxWidth: '100%', borderRadius: '0.25rem' }}
                        />
                      ) : (
                        <div className="emailPreviewImagePlaceholder">
                          Image Placeholder
                        </div>
                      )}
                    </div>
                  );
                case 'button':
                  return (
                    <div key={block.id} className="emailPreviewButtonWrap">
                      <span
                        className={`emailPreviewButton ${block.variant === 'secondary' ? 'emailPreviewButtonSecondary' : ''} ${block.variant === 'link' ? 'emailPreviewButtonLink' : ''}`}
                      >
                        {block.text || 'Button'}
                      </span>
                    </div>
                  );
                case 'divider':
                  return <hr key={block.id} className="emailPreviewDivider" />;
                case 'spacer':
                  return <div key={block.id} style={{ height: block.height }} />;
                default:
                  return null;
              }
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
