import { useParams, useNavigate } from 'react-router-dom';
import { Button, Icon } from '@ui5/webcomponents-react';
import { useFlowStore } from '@/store/flowStore';
import type { MessageChannel, SendMessageNodeConfig, ChannelContent } from '@/types/node';
import type { EmailBlock } from '@/types/channelContent';
import { CHANNEL_META } from '@/utils/channelMeta';
import { extractEditableRegionsFromBlocks, extractEditableRegionsFromChannel } from './utils/editableRegionUtils';
import EmailBlockEditor from './editors/EmailBlockEditor';
import SmsFullEditor from './editors/SmsFullEditor';
import PushFullEditor from './editors/PushFullEditor';
import GenericFullEditor from './editors/GenericFullEditor';
import './ChannelEditor.css';

export default function ChannelEditor() {
  const { id, nodeId, channel } = useParams<{ id: string; nodeId: string; channel: string }>();
  const navigate = useNavigate();
  const nodes = useFlowStore((s) => s.nodes);
  const updateNodeData = useFlowStore((s) => s.updateNodeData);

  const node = nodes.find((n) => n.id === nodeId);
  const config = node?.data?.config as SendMessageNodeConfig | undefined;
  const ch = channel as MessageChannel;
  const meta = CHANNEL_META[ch];
  const content: ChannelContent = config?.channelContents?.[ch] || { status: 'placeholder', body: '' };

  const updateContent = (patch: Partial<ChannelContent>) => {
    if (!nodeId || !config) return;
    const existing = config.channelContents[ch] || { status: 'placeholder' as const, body: '' };
    const updated: ChannelContent = { ...existing, ...patch };
    if (updated.body?.trim()) {
      updated.status = 'created';
    }
    updateNodeData(nodeId, {
      config: {
        ...config,
        channelContents: { ...config.channelContents, [ch]: updated },
      },
    });
  };

  const handleSaveAndClose = () => {
    // Compute editable regions before navigating back
    if (ch === 'email' && content.blocks) {
      const regions = extractEditableRegionsFromBlocks(content.blocks);
      updateContent({ editableRegions: regions });
    } else if (ch !== 'email') {
      const regions = extractEditableRegionsFromChannel(ch, content);
      updateContent({ editableRegions: regions });
    }
    navigate(`/flows/${id}/edit`);
  };

  const handleBack = () => {
    navigate(`/flows/${id}/edit`);
  };

  if (!node || !config) {
    return (
      <div className="channelEditorPage">
        <div className="channelEditorToolbar">
          <Button design="Transparent" icon="nav-back" onClick={handleBack}>
            Back to Flow
          </Button>
        </div>
        <div className="channelEditorEmpty">
          <Icon name="message-warning" style={{ fontSize: '2rem', color: 'var(--sapWarningColor)' }} />
          <span>Node not found. Return to the flow editor.</span>
        </div>
      </div>
    );
  }

  return (
    <div className="channelEditorPage">
      {/* Toolbar */}
      <div className="channelEditorToolbar">
        <div className="channelEditorToolbarLeft">
          <Button design="Transparent" icon="nav-back" onClick={handleBack} />
          <Icon name={meta?.icon || 'email'} style={{ color: meta?.color, fontSize: '1rem' }} />
          <span className="channelEditorTitle">{meta?.label || channel} Editor</span>
          <span className="channelEditorNodeName">{config.nodeName || 'Untitled'}</span>
        </div>
        <div className="channelEditorToolbarRight">
          <Button design="Default" onClick={handleBack}>
            Cancel
          </Button>
          <Button design="Emphasized" icon="save" onClick={handleSaveAndClose}>
            Save &amp; Close
          </Button>
        </div>
      </div>

      {/* Editor body */}
      <div className="channelEditorBody">
        {ch === 'email' && (
          <EmailBlockEditor content={content} onChange={updateContent} />
        )}
        {ch === 'sms' && (
          <SmsFullEditor content={content} onChange={updateContent} />
        )}
        {ch === 'push' && (
          <PushFullEditor content={content} onChange={updateContent} />
        )}
        {ch !== 'email' && ch !== 'sms' && ch !== 'push' && (
          <GenericFullEditor channel={ch} content={content} onChange={updateContent} />
        )}
      </div>
    </div>
  );
}
