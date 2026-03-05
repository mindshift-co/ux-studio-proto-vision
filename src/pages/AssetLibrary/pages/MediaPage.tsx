import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon, Input } from '@ui5/webcomponents-react';
import { mediaAssets } from '@/mock/assetLibrary';
import '../AssetLibrary.css';

const mediaTypeColors: Record<string, { bg: string; color: string }> = {
  image: { bg: '#e1f4ff', color: '#0070f2' },
  video: { bg: '#f3e0ff', color: '#7800a3' },
  document: { bg: '#fff3e0', color: '#e76500' },
};

export default function MediaPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const q = search.toLowerCase();

  const filtered = mediaAssets.filter(
    (a) => a.filename.toLowerCase().includes(q),
  );

  const handleCopy = (asset: typeof mediaAssets[0]) => {
    navigator.clipboard.writeText(asset.url);
    setCopiedId(asset.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="assetLibraryPage">
      <div className="breadcrumbNav">
        <span className="breadcrumbLink" onClick={() => navigate('/')}>Dashboard</span>
        <span>/</span>
        <span className="breadcrumbLink" onClick={() => navigate('/asset-library')}>Asset Library</span>
        <span>/</span>
        <span>Media</span>
      </div>

      <h2>Media</h2>
      <p className="alSubtitle">Images, videos, and documents available for use in your flows and messages.</p>

      <div className="alToolbar">
        <Input
          placeholder="Search media..."
          icon={<Icon name="search" />}
          value={search}
          onInput={(e: any) => setSearch(e.target.value)}
          className="alSearchInput"
        />
      </div>

      <div className="alGrid">
        {filtered.map((asset) => {
          const mc = mediaTypeColors[asset.mediaType];
          return (
            <div
              key={asset.id}
              className="alCard alCardClickable"
              onClick={() => handleCopy(asset)}
              title={`Click to copy URL: ${asset.url}`}
            >
              <div className="alCardIcon" style={{ background: `color-mix(in srgb, ${mc.color} 12%, transparent)` }}>
                <Icon name={asset.icon} style={{ color: mc.color, fontSize: '1.25rem' }} />
              </div>
              <div className="alCardBody">
                <span className="alCardTitle">
                  {asset.filename}
                  {copiedId === asset.id && <span className="alCopied"> Copied!</span>}
                </span>
                <span className="alCardDesc">{asset.fileSize}</span>
                <span className="alBadge" style={{ background: mc.bg, color: mc.color }}>
                  {asset.mediaType.toUpperCase()}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="alEmpty">
          <Icon name="search" style={{ fontSize: '2rem', color: 'var(--sapContent_LabelColor)' }} />
          <span>No media match "{search}"</span>
        </div>
      )}
    </div>
  );
}
