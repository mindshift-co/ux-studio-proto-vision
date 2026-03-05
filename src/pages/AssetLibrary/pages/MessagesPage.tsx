import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon, Input } from '@ui5/webcomponents-react';
import { messageTemplates } from '@/mock/assetLibrary';
import '../AssetLibrary.css';

const channelColors: Record<string, { bg: string; color: string }> = {
  email: { bg: '#e1f4ff', color: '#0070f2' },
  sms: { bg: '#e0f5e0', color: '#256f3a' },
  push: { bg: '#fff3e0', color: '#e76500' },
  whatsapp: { bg: '#e0f5e0', color: '#256f3a' },
  rcs: { bg: '#e1ecff', color: '#4285f4' },
  msteams: { bg: '#eceaff', color: '#6264a7' },
};

export default function MessagesPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const q = search.toLowerCase();

  const filtered = messageTemplates.filter(
    (t) => t.name.toLowerCase().includes(q) || t.body.toLowerCase().includes(q),
  );

  return (
    <div className="assetLibraryPage">
      <div className="breadcrumbNav">
        <span className="breadcrumbLink" onClick={() => navigate('/')}>Dashboard</span>
        <span>/</span>
        <span className="breadcrumbLink" onClick={() => navigate('/asset-library')}>Asset Library</span>
        <span>/</span>
        <span>Messages</span>
      </div>

      <h2>Messages</h2>
      <p className="alSubtitle">Pre-built message templates for email, SMS, push, WhatsApp, RCS, and MS Teams channels.</p>

      <div className="alToolbar">
        <Input
          placeholder="Search messages..."
          icon={<Icon name="search" />}
          value={search}
          onInput={(e: any) => setSearch(e.target.value)}
          className="alSearchInput"
        />
      </div>

      <div className="alGrid">
        {filtered.map((template) => {
          const ch = channelColors[template.channel];
          return (
            <div key={template.id} className="alCard">
              <div className="alCardIcon" style={{ background: `color-mix(in srgb, ${ch.color} 12%, transparent)` }}>
                <Icon name={template.icon} style={{ color: ch.color, fontSize: '1.25rem' }} />
              </div>
              <div className="alCardBody">
                <span className="alCardTitle">{template.name}</span>
                <span className="alCardDesc">{template.subject || template.body}</span>
                <span className="alBadge" style={{ background: ch.bg, color: ch.color }}>
                  {template.channel.toUpperCase()}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="alEmpty">
          <Icon name="search" style={{ fontSize: '2rem', color: 'var(--sapContent_LabelColor)' }} />
          <span>No messages match "{search}"</span>
        </div>
      )}
    </div>
  );
}
