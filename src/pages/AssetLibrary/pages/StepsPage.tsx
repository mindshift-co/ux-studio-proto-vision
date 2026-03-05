import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon, Input } from '@ui5/webcomponents-react';
import type { FlowNodeType } from '@/types/node';
import '../AssetLibrary.css';

const stepItems: { type: FlowNodeType; label: string; icon: string; color: string; description: string }[] = [
  { type: 'trigger', label: 'Trigger', icon: 'initiative', color: '#0070f2', description: 'Start a flow based on an event' },
  { type: 'sendMessage', label: 'Send Message', icon: 'email', color: '#256f3a', description: 'Email, SMS, push, or WhatsApp' },
  { type: 'decision', label: 'Decision', icon: 'decision', color: '#e76500', description: 'Branch based on a condition' },
  { type: 'wait', label: 'Wait', icon: 'fob-watch', color: '#6b6b6b', description: 'Pause for a set duration' },
  { type: 'aiAssistant', label: 'AI Assistant', icon: 'ai', color: '#7800a3', description: 'Generate content with AI' },
  { type: 'performAction', label: 'Perform Action', icon: 'action', color: '#1a3e72', description: 'Execute a system action' },
  { type: 'end', label: 'End', icon: 'stop', color: '#bb0000', description: 'Terminate the flow' },
];

export default function StepsPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const q = search.toLowerCase();

  const filtered = stepItems.filter(
    (s) => s.label.toLowerCase().includes(q) || s.description.toLowerCase().includes(q),
  );

  return (
    <div className="assetLibraryPage">
      <div className="breadcrumbNav">
        <span className="breadcrumbLink" onClick={() => navigate('/')}>Dashboard</span>
        <span>/</span>
        <span className="breadcrumbLink" onClick={() => navigate('/asset-library')}>Asset Library</span>
        <span>/</span>
        <span>Steps</span>
      </div>

      <h2>Steps</h2>
      <p className="alSubtitle">Drag-and-drop building blocks for your engagement flows.</p>

      <div className="alToolbar">
        <Input
          placeholder="Search steps..."
          icon={<Icon name="search" />}
          value={search}
          onInput={(e: any) => setSearch(e.target.value)}
          className="alSearchInput"
        />
      </div>

      <div className="alGrid">
        {filtered.map((item) => (
          <div key={item.type} className="alCard">
            <div className="alCardIcon" style={{ background: `color-mix(in srgb, ${item.color} 12%, transparent)` }}>
              <Icon name={item.icon} style={{ color: item.color, fontSize: '1.25rem' }} />
            </div>
            <div className="alCardBody">
              <span className="alCardTitle">{item.label}</span>
              <span className="alCardDesc">{item.description}</span>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="alEmpty">
          <Icon name="search" style={{ fontSize: '2rem', color: 'var(--sapContent_LabelColor)' }} />
          <span>No steps match "{search}"</span>
        </div>
      )}
    </div>
  );
}
