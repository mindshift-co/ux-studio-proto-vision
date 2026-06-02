import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, Icon } from '@ui5/webcomponents-react';
import { useFlowStore } from '@/store/flowStore';
import { useAppStore } from '@/store/appStore';
import type { MessageChannel, SendMessageNodeConfig, ChannelContent } from '@/types/node';
import { CHANNEL_META } from '@/utils/channelMeta';
import { extractEditableRegionsFromBlocks, extractEditableRegionsFromChannel } from './utils/editableRegionUtils';
import EmailEditor from './EmailEditor/EmailEditor';
import SmsFullEditor from './editors/SmsFullEditor';
import PushFullEditor from './editors/PushFullEditor';
import GenericFullEditor from './editors/GenericFullEditor';
import EditorSection from './sections/EditorSection';
import PreviewSection from './sections/PreviewSection';
import './ChannelEditor.css';

export default function ChannelEditor() {
  const { id, nodeId, channel } = useParams<{ id: string; nodeId: string; channel: string }>();
  const navigate = useNavigate();
  const nodes = useFlowStore((s) => s.nodes);
  const flowId = useFlowStore((s) => s.flowId);
  const setFlow = useFlowStore((s) => s.setFlow);
  const updateNodeData = useFlowStore((s) => s.updateNodeData);
  const flow = useAppStore((s) => s.flows.find((f) => f.id === id));

  // Hydrate flowStore on direct navigation / page refresh — the parent FlowEditor
  // route normally seeds it, but this route is a sibling, not nested.
  useEffect(() => {
    if (flow && flow.id !== flowId) {
      setFlow(flow.id, flow.nodes, flow.edges);
    }
  }, [flow?.id, flowId, setFlow]);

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
        <div className="channelEditorPageHeader">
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

  const titleText = `${config.nodeName || flow?.name || 'Message'} · ${meta?.label || channel}`;

  return (
    <div className="channelEditorPage">
      {/* Page header */}
      <div className="channelEditorPageHeader">
        <div className="channelEditorPageHeaderLeft">
          <Button design="Transparent" icon="nav-back" onClick={handleBack} />
          <Icon
            name={meta?.icon || 'email'}
            style={{ color: meta?.color, fontSize: '1.125rem' }}
            className="channelEditorChannelIcon"
          />
          <span className="channelEditorPageTitle">{titleText}</span>
        </div>
        <div className="channelEditorPageHeaderRight">
          <Button design="Default" onClick={handleBack}>
            Cancel
          </Button>
          <Button design="Emphasized" icon="save" onClick={handleSaveAndClose}>
            Save
          </Button>
        </div>
      </div>

      {/* 50/50 body */}
      <div className="channelEditorBody">
        <div className="channelEditorLeft">
          {ch === 'email' && (
            <EmailEditor content={content} onChange={updateContent} />
          )}
          {ch === 'sms' && (
            <EditorSection title="Edit Content">
              <SmsFullEditor content={content} onChange={updateContent} />
            </EditorSection>
          )}
          {ch === 'push' && (
            <EditorSection title="Edit Content">
              <PushFullEditor content={content} onChange={updateContent} />
            </EditorSection>
          )}
          {ch !== 'email' && ch !== 'sms' && ch !== 'push' && (
            <EditorSection title="Edit Content">
              <GenericFullEditor channel={ch} content={content} onChange={updateContent} />
            </EditorSection>
          )}
        </div>
        <div className="channelEditorRight">
          <PreviewSection channel={ch} content={content} />
        </div>
      </div>
    </div>
  );
}
