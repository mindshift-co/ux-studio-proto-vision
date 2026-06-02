import { Icon } from '@ui5/webcomponents-react';
import type { CatalogItem } from './catalog';
import './BlockCatalogCard.css';

interface Props {
  item: CatalogItem;
  onAdd: (item: CatalogItem) => void;
}

function Thumbnail({ kind }: { kind: CatalogItem['thumbnail'] }) {
  switch (kind) {
    case 'header':
      return (
        <div className="thumb thumb-header">
          <div className="thumb-logo">LOGO</div>
          <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
            <span className="thumb-line tiny" style={{ width: 24 }} />
            <span className="thumb-line tiny" style={{ width: 24 }} />
            <span className="thumb-line tiny" style={{ width: 24 }} />
          </div>
        </div>
      );
    case 'hero':
      return (
        <div className="thumb thumb-hero">
          <div className="thumb-hero-overlay">
            <span className="thumb-line bold" />
            <span className="thumb-line short" />
            <span className="thumb-cta-pill" />
          </div>
        </div>
      );
    case 'text':
      return (
        <div className="thumb thumb-text">
          <span className="thumb-line bold" />
          <span className="thumb-line" />
          <span className="thumb-line" />
          <span className="thumb-line short" />
        </div>
      );
    case 'image':
      return (
        <div className="thumb thumb-image">
          <Icon name="picture" />
        </div>
      );
    case 'gallery':
      return (
        <div className="thumb thumb-gallery">
          <div className="thumb-gallery-cell"><Icon name="picture" /></div>
          <div className="thumb-gallery-cell"><Icon name="picture" /></div>
          <div className="thumb-gallery-cell"><Icon name="picture" /></div>
          <div className="thumb-gallery-cell"><Icon name="picture" /></div>
        </div>
      );
    case 'video':
      return (
        <div className="thumb thumb-video">
          <div className="thumb-video-frame">
            <div className="thumb-video-play"><Icon name="play" /></div>
          </div>
          <span className="thumb-line short" />
        </div>
      );
    case 'quote':
      return (
        <div className="thumb thumb-quote">
          <span className="thumb-quote-mark">"</span>
          <span className="thumb-line" />
          <span className="thumb-line short" />
          <span className="thumb-line tiny" style={{ marginTop: 4 }} />
        </div>
      );
    case 'button':
      return (
        <div className="thumb thumb-button">
          <div className="thumb-cta-pill big" />
        </div>
      );
    case 'twoColumn':
      return (
        <div className="thumb thumb-twoCol">
          <div className="thumb-twoCol-img"><Icon name="picture" /></div>
          <div className="thumb-twoCol-text">
            <span className="thumb-line bold" />
            <span className="thumb-line" />
            <span className="thumb-line short" />
          </div>
        </div>
      );
    case 'productCard':
      return (
        <div className="thumb thumb-productCard">
          <div className="thumb-product-img"><Icon name="picture" /></div>
          <span className="thumb-line bold" />
          <span className="thumb-line short" />
          <div className="thumb-cta-pill" />
        </div>
      );
    case 'productRecs':
      return (
        <div className="thumb thumb-productRecs">
          {[0, 1, 2].map((i) => (
            <div key={i} className="thumb-product-mini">
              <div className="thumb-product-mini-img"><Icon name="picture" /></div>
              <span className="thumb-line tiny" style={{ width: '80%' }} />
              <span className="thumb-line tiny" style={{ width: '50%' }} />
            </div>
          ))}
        </div>
      );
    case 'divider':
      return (
        <div className="thumb thumb-divider">
          <div className="thumb-divider-line" />
        </div>
      );
    case 'spacer':
      return (
        <div className="thumb thumb-spacer">
          <div className="thumb-spacer-arrow"><Icon name="resize-vertical" /></div>
        </div>
      );
    case 'footer':
      return (
        <div className="thumb thumb-footer">
          <div className="thumb-logo">LOGO</div>
          <div className="thumb-socials">
            <span /><span /><span />
          </div>
          <span className="thumb-line tiny" style={{ width: 80 }} />
        </div>
      );
    default:
      return <div className="thumb" />;
  }
}

export default function BlockCatalogCard({ item, onAdd }: Props) {
  return (
    <button
      className="blockCatalogCard"
      type="button"
      onClick={() => onAdd(item)}
      title={`Add ${item.label}`}
    >
      <Thumbnail kind={item.thumbnail} />
      <div className="blockCatalogCardBody">
        <span className="blockCatalogCardLabel">{item.label}</span>
        {item.description && <span className="blockCatalogCardDesc">{item.description}</span>}
      </div>
    </button>
  );
}
