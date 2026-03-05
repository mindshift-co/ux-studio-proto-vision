import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon, Input } from '@ui5/webcomponents-react';
import { flowSnippets } from '@/mock/assetLibrary';
import '../AssetLibrary.css';

export default function SnippetsPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const q = search.toLowerCase();

  const filtered = flowSnippets.filter(
    (s) => s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q),
  );

  return (
    <div className="assetLibraryPage">
      <div className="breadcrumbNav">
        <span className="breadcrumbLink" onClick={() => navigate('/')}>Dashboard</span>
        <span>/</span>
        <span className="breadcrumbLink" onClick={() => navigate('/asset-library')}>Asset Library</span>
        <span>/</span>
        <span>Snippets</span>
      </div>

      <h2>Snippets</h2>
      <p className="alSubtitle">Reusable multi-node flow fragments you can drop into any engagement flow.</p>

      <div className="alToolbar">
        <Input
          placeholder="Search snippets..."
          icon={<Icon name="search" />}
          value={search}
          onInput={(e: any) => setSearch(e.target.value)}
          className="alSearchInput"
        />
      </div>

      <div className="alGrid">
        {filtered.map((snippet) => (
          <div key={snippet.id} className="alCard">
            <div className="alCardIcon" style={{ background: 'color-mix(in srgb, #1a3e72 12%, transparent)' }}>
              <Icon name={snippet.icon} style={{ color: '#1a3e72', fontSize: '1.25rem' }} />
            </div>
            <div className="alCardBody">
              <span className="alCardTitle">
                {snippet.name}
                <span className="alPill">{snippet.nodes.length} nodes</span>
              </span>
              <span className="alCardDesc">{snippet.description}</span>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="alEmpty">
          <Icon name="search" style={{ fontSize: '2rem', color: 'var(--sapContent_LabelColor)' }} />
          <span>No snippets match "{search}"</span>
        </div>
      )}
    </div>
  );
}
