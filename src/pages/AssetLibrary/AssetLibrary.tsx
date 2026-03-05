import { useNavigate } from 'react-router-dom';
import { Icon } from '@ui5/webcomponents-react';
import { messageTemplates, landingPageTemplates, mediaAssets, flowSnippets } from '@/mock/assetLibrary';
import './AssetLibrary.css';

const categories: { path: string; label: string; icon: string; color: string; description: string; count: number }[] = [
  { path: '/asset-library/steps', label: 'Steps', icon: 'process', color: '#0070f2', description: 'Drag-and-drop building blocks for flows', count: 7 },
  { path: '/asset-library/messages', label: 'Messages', icon: 'email', color: '#256f3a', description: 'Pre-built message templates', count: messageTemplates.length },
  { path: '/asset-library/landing-pages', label: 'Landing Pages', icon: 'document', color: '#7800a3', description: 'Forms, promotions, and showcases', count: landingPageTemplates.length },
  { path: '/asset-library/media', label: 'Media', icon: 'attachment', color: '#e76500', description: 'Images, videos, and documents', count: mediaAssets.length },
  { path: '/asset-library/snippets', label: 'Snippets', icon: 'puzzle', color: '#1a3e72', description: 'Reusable multi-node flow fragments', count: flowSnippets.length },
];

export default function AssetLibrary() {
  const navigate = useNavigate();

  return (
    <div className="assetLibraryPage">
      <div className="breadcrumbNav">
        <span className="breadcrumbLink" onClick={() => navigate('/')}>Dashboard</span>
        <span>/</span>
        <span>Asset Library</span>
      </div>

      <h2>Asset Library</h2>
      <p className="alSubtitle">Browse reusable steps, message templates, landing pages, media assets, and flow snippets.</p>

      <div className="alCategoryGrid">
        {categories.map((cat) => (
          <div
            key={cat.path}
            className="alCategoryCard"
            onClick={() => navigate(cat.path)}
          >
            <div className="alCategoryIcon" style={{ background: `color-mix(in srgb, ${cat.color} 12%, transparent)` }}>
              <Icon name={cat.icon} style={{ color: cat.color, fontSize: '1.5rem' }} />
            </div>
            <div className="alCategoryBody">
              <span className="alCategoryTitle">{cat.label}</span>
              <span className="alCategoryDesc">{cat.description}</span>
            </div>
            <span className="alCategoryCount">{cat.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
