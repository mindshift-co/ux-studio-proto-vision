import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon, Input } from '@ui5/webcomponents-react';
import { landingPageTemplates } from '@/mock/assetLibrary';
import '../AssetLibrary.css';

const pageTypeColors: Record<string, { bg: string; color: string }> = {
  form: { bg: '#e1f4ff', color: '#0070f2' },
  info: { bg: '#f3e0ff', color: '#7800a3' },
  promo: { bg: '#fff3e0', color: '#e76500' },
};

export default function LandingPagesPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const q = search.toLowerCase();

  const filtered = landingPageTemplates.filter(
    (t) => t.name.toLowerCase().includes(q) || t.description.toLowerCase().includes(q),
  );

  return (
    <div className="assetLibraryPage">
      <div className="breadcrumbNav">
        <span className="breadcrumbLink" onClick={() => navigate('/')}>Dashboard</span>
        <span>/</span>
        <span className="breadcrumbLink" onClick={() => navigate('/asset-library')}>Asset Library</span>
        <span>/</span>
        <span>Landing Pages</span>
      </div>

      <h2>Landing Pages</h2>
      <p className="alSubtitle">Landing page templates for forms, promotions, and product showcases.</p>

      <div className="alToolbar">
        <Input
          placeholder="Search landing pages..."
          icon={<Icon name="search" />}
          value={search}
          onInput={(e: any) => setSearch(e.target.value)}
          className="alSearchInput"
        />
      </div>

      <div className="alGrid">
        {filtered.map((template) => {
          const tc = pageTypeColors[template.pageType];
          return (
            <div key={template.id} className="alCard">
              <div className="alCardIcon" style={{ background: `color-mix(in srgb, ${tc.color} 12%, transparent)` }}>
                <Icon name={template.icon} style={{ color: tc.color, fontSize: '1.25rem' }} />
              </div>
              <div className="alCardBody">
                <span className="alCardTitle">{template.name}</span>
                <span className="alCardDesc">{template.description}</span>
                <span className="alBadge" style={{ background: tc.bg, color: tc.color }}>
                  {template.pageType.toUpperCase()}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="alEmpty">
          <Icon name="search" style={{ fontSize: '2rem', color: 'var(--sapContent_LabelColor)' }} />
          <span>No landing pages match "{search}"</span>
        </div>
      )}
    </div>
  );
}
