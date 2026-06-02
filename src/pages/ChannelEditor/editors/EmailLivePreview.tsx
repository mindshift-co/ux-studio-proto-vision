import { Icon } from '@ui5/webcomponents-react';
import type { EmailBlock } from '@/types/channelContent';
import './EmailBlockEditor.css';

interface Props {
  subject: string;
  blocks: EmailBlock[];
}

function ImagePlaceholder({ heightHint }: { heightHint?: number }) {
  return (
    <div className="emailPreviewImagePlaceholder" style={{ minHeight: heightHint }}>
      <Icon name="picture" />
      <span>Image</span>
    </div>
  );
}

export default function EmailLivePreview({ subject, blocks }: Props) {
  return (
    <div className="emailPreview">
      <div className="emailPreviewHeader">
        <span className="emailPreviewLabel">Live Preview</span>
      </div>
      <div className="emailPreviewFrame">
        <div className="emailPreviewEnvelope">
          <div className="emailPreviewSubject">
            <strong>{subject || 'No subject'}</strong>
          </div>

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
                        <img src={block.src} alt={block.alt} style={{ maxWidth: '100%', borderRadius: '0.25rem' }} />
                      ) : (
                        <ImagePlaceholder heightHint={120} />
                      )}
                    </div>
                  );
                case 'button':
                  return (
                    <div key={block.id} className="emailPreviewButtonWrap">
                      <span className={`emailPreviewButton ${block.variant === 'secondary' ? 'emailPreviewButtonSecondary' : ''} ${block.variant === 'link' ? 'emailPreviewButtonLink' : ''}`}>
                        {block.text || 'Button'}
                      </span>
                    </div>
                  );
                case 'divider':
                  return <hr key={block.id} className="emailPreviewDivider" />;
                case 'spacer':
                  return <div key={block.id} style={{ height: block.height }} />;

                /* ─── Composite blocks ──────────────────── */
                case 'hero':
                  return (
                    <div key={block.id} className="emailPreviewHero">
                      {block.imageSrc ? (
                        <img src={block.imageSrc} alt={block.imageAlt} style={{ width: '100%', display: 'block' }} />
                      ) : (
                        <ImagePlaceholder heightHint={160} />
                      )}
                      <div className="emailPreviewHeroOverlay">
                        <h2>{block.heading}</h2>
                        <p>{block.subheading}</p>
                        {block.ctaText && <span className="emailPreviewButton">{block.ctaText}</span>}
                      </div>
                    </div>
                  );

                case 'headerNav':
                  return (
                    <div key={block.id} className="emailPreviewHeaderNav">
                      {block.logoSrc ? (
                        <img src={block.logoSrc} alt="logo" style={{ height: 28 }} />
                      ) : (
                        <div className="emailPreviewLogoMark">LOGO</div>
                      )}
                      <nav>
                        {block.links.map((l, i) => (
                          <span key={i} className="emailPreviewHeaderLink">{l.label}</span>
                        ))}
                      </nav>
                    </div>
                  );

                case 'footer':
                  return (
                    <div key={block.id} className="emailPreviewFooter">
                      <div className="emailPreviewFooterTagline">{block.tagline}</div>
                      <div className="emailPreviewFooterSocial">
                        {block.socialLinks.map((s, i) => (
                          <span key={i} className="emailPreviewFooterIcon">
                            <Icon name={s.network === 'twitter' ? 'discussion' : s.network === 'instagram' ? 'picture' : s.network === 'facebook' ? 'group' : 'business-card'} />
                          </span>
                        ))}
                      </div>
                      <div className="emailPreviewFooterFinePrint">{block.unsubscribeText}</div>
                    </div>
                  );

                case 'productCard':
                  return (
                    <div key={block.id} className="emailPreviewProductCard">
                      {block.imageSrc ? (
                        <img src={block.imageSrc} alt={block.title} />
                      ) : (
                        <ImagePlaceholder heightHint={140} />
                      )}
                      <div className="emailPreviewProductCardBody">
                        <div className="emailPreviewProductCardTitle">{block.title}</div>
                        <div className="emailPreviewProductCardPrice">{block.price}</div>
                        {block.ctaText && <span className="emailPreviewButton emailPreviewButtonSecondary">{block.ctaText}</span>}
                      </div>
                    </div>
                  );

                case 'productRecs':
                  return (
                    <div key={block.id} className="emailPreviewRecs">
                      <div className="emailPreviewRecsHeader">
                        <h3>{block.heading}</h3>
                        {block.joulePersonalized && (
                          <span className="emailPreviewJouleBadge">
                            <Icon name="da" /> Personalized
                          </span>
                        )}
                      </div>
                      <div className="emailPreviewRecsGrid">
                        {block.products.map((p, i) => (
                          <div key={i} className="emailPreviewRecsItem">
                            {p.imageSrc ? (
                              <img src={p.imageSrc} alt={p.title} />
                            ) : (
                              <ImagePlaceholder heightHint={80} />
                            )}
                            <div className="emailPreviewRecsItemTitle">{p.title}</div>
                            <div className="emailPreviewRecsItemPrice">{p.price}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );

                case 'gallery':
                  return (
                    <div key={block.id} className={`emailPreviewGallery emailPreviewGallery--${block.layout}`}>
                      {block.images.map((img, i) => (
                        <div key={i} className="emailPreviewGalleryItem">
                          {img.src ? <img src={img.src} alt={img.alt} /> : <ImagePlaceholder />}
                        </div>
                      ))}
                    </div>
                  );

                case 'quote':
                  return (
                    <div key={block.id} className="emailPreviewQuote">
                      <div className="emailPreviewQuoteText">"{block.quote}"</div>
                      <div className="emailPreviewQuoteAttribution">— {block.attribution}</div>
                    </div>
                  );

                case 'video':
                  return (
                    <div key={block.id} className="emailPreviewVideo">
                      <div className="emailPreviewVideoThumb">
                        {block.thumbnailSrc ? (
                          <img src={block.thumbnailSrc} alt="" style={{ width: '100%', display: 'block' }} />
                        ) : (
                          <ImagePlaceholder heightHint={140} />
                        )}
                        <div className="emailPreviewVideoPlay">
                          <Icon name="play" />
                        </div>
                      </div>
                      <div className="emailPreviewVideoHeading">{block.heading}</div>
                    </div>
                  );

                case 'twoColumn': {
                  const imageEl = block.imageSrc ? (
                    <img src={block.imageSrc} alt={block.heading} />
                  ) : (
                    <ImagePlaceholder heightHint={120} />
                  );
                  const textEl = (
                    <div className="emailPreviewTwoColText">
                      <h3>{block.heading}</h3>
                      <p>{block.body}</p>
                      {block.ctaText && <span className="emailPreviewButton emailPreviewButtonLink">{block.ctaText}</span>}
                    </div>
                  );
                  return (
                    <div key={block.id} className="emailPreviewTwoCol">
                      <div className="emailPreviewTwoColImage">{block.imageSide === 'left' ? imageEl : textEl}</div>
                      <div className="emailPreviewTwoColImage">{block.imageSide === 'left' ? textEl : imageEl}</div>
                    </div>
                  );
                }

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
