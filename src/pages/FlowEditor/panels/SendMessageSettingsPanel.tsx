import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Input, Icon, TextArea, Button } from '@ui5/webcomponents-react';
import type { FlowNodeData } from '@/types/flow';
import type { SendMessageNodeConfig, MessageChannel, ChannelContent, } from '@/types/node';
import type { EmailBlock } from '@/types/channelContent';
import type { EditableRegion } from '@/types/channelContent';
import { ALL_CHANNELS, CHANNEL_META } from '@/utils/channelMeta';
import { useFlowStore } from '@/store/flowStore';
import { migrateSendMessageConfig } from '@/utils/migrateConfig';
import { syncEditableValueToContent } from '@/pages/ChannelEditor/utils/editableRegionUtils';
import TemplatePickerDialog from './TemplatePickerDialog';
import EmailLivePreview from '@/pages/ChannelEditor/editors/EmailLivePreview';
import ExpandablePreview from '@/components/ExpandablePreview/ExpandablePreview';
import './SendMessageSettingsPanel.css';

interface Props {
  nodeId: string;
  data: FlowNodeData;
}

export default function SendMessageSettingsPanel({ nodeId, data }: Props) {
  const { id: flowId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const updateNodeData = useFlowStore((s) => s.updateNodeData);
  const [activeTab, setActiveTab] = useState<MessageChannel | null>(null);
  const [templateDialogOpen, setTemplateDialogOpen] = useState(false);
  const [expandedChannel, setExpandedChannel] = useState<MessageChannel | null>(null);

  const config: SendMessageNodeConfig =
    'enabledChannels' in data.config
      ? (data.config as SendMessageNodeConfig)
      : migrateSendMessageConfig(data.config);

  const updateConfig = (patch: Partial<SendMessageNodeConfig>) => {
    updateNodeData(nodeId, { config: { ...config, ...patch } });
  };

  const handleSourceChange = (newSource: string) => {
    const oldSource = config.sourceText;
    const newContents = { ...config.channelContents };
    let changed = false;

    for (const ch of config.enabledChannels) {
      const content = newContents[ch];
      if (!content) continue;
      const bodyMatchesSource = !content.body || content.body === oldSource;
      if (bodyMatchesSource) {
        const maxLen = CHANNEL_META[ch].maxLength;
        newContents[ch] = {
          ...content,
          body: maxLen ? newSource.slice(0, maxLen) : newSource,
          status: newSource.trim() ? 'created' : 'placeholder',
        };
        changed = true;
      }
    }

    updateNodeData(nodeId, {
      config: {
        ...config,
        sourceText: newSource,
        ...(changed ? { channelContents: newContents } : {}),
      },
    });
  };

  const toggleChannel = (ch: MessageChannel) => {
    const enabled = config.enabledChannels.includes(ch);
    let newChannels: MessageChannel[];
    let newContents = { ...config.channelContents };

    if (enabled) {
      newChannels = config.enabledChannels.filter((c) => c !== ch);
      delete newContents[ch];
      if (activeTab === ch) setActiveTab(newChannels[0] || null);
    } else {
      newChannels = [...config.enabledChannels, ch];
      const maxLen = CHANNEL_META[ch].maxLength;
      const seededBody = maxLen
        ? config.sourceText.slice(0, maxLen)
        : config.sourceText;
      newContents[ch] = {
        status: seededBody.trim() ? 'created' : 'placeholder',
        body: seededBody,
        ...(ch === 'email' ? { subject: config.nodeName || '' } : {}),
        ...(ch === 'push' ? { title: config.nodeName || '' } : {}),
      };
      setActiveTab(ch);
    }

    updateNodeData(nodeId, {
      config: { ...config, enabledChannels: newChannels, channelContents: newContents },
    });
  };

  const handleEditableRegionChange = (
    ch: MessageChannel,
    editableId: string,
    newValue: string,
  ) => {
    const content = config.channelContents[ch] || { status: 'placeholder' as const, body: '' };
    const updated = syncEditableValueToContent(content, ch, editableId, newValue);
    // Also update the editableRegions array value
    if (updated.editableRegions) {
      updated.editableRegions = updated.editableRegions.map((r) =>
        r.editableId === editableId ? { ...r, value: newValue } : r,
      );
    }
    updateConfig({
      channelContents: { ...config.channelContents, [ch]: updated },
    });
  };

  const handleTemplateSelect = (template: { channel: MessageChannel; body: string; subject?: string; id: string }) => {
    let newChannels = config.enabledChannels;
    if (!newChannels.includes(template.channel)) {
      newChannels = [...newChannels, template.channel];
    }

    const content: ChannelContent = {
      status: 'created',
      body: template.body,
      subject: template.subject,
      linkedTemplateId: template.id,
    };

    updateNodeData(nodeId, {
      config: {
        ...config,
        enabledChannels: newChannels,
        channelContents: { ...config.channelContents, [template.channel]: content },
      },
    });
    setActiveTab(template.channel);
    setTemplateDialogOpen(false);
  };

  const currentTab = activeTab && config.enabledChannels.includes(activeTab)
    ? activeTab
    : config.enabledChannels[0] || null;

  const createdCount = config.enabledChannels.filter(
    (ch) => config.channelContents[ch]?.status === 'created',
  ).length;

  const renderEditableRegions = (ch: MessageChannel) => {
    const content = config.channelContents[ch];
    if (!content) return null;

    const regions: EditableRegion[] = content.editableRegions || [];

    if (regions.length === 0) {
      return (
        <div className="channelNoRegions">
          <Icon name="document-text" style={{ fontSize: '1.5rem', color: 'var(--sapContent_LabelColor)' }} />
          <span>Open the editor to design content and define editable fields.</span>
          <Button
            design="Emphasized"
            icon="edit"
            onClick={() => navigate(`/flows/${flowId}/edit/channel/${nodeId}/${ch}`)}
          >
            Edit {CHANNEL_META[ch].label} Content
          </Button>
        </div>
      );
    }

    return (
      <div className="channelRegions">
        {regions.map((region) => (
          <div className="settingsField" key={region.editableId}>
            <label>{region.label}</label>
            {region.fieldType === 'textarea' ? (
              <TextArea
                value={region.value}
                onInput={(e: any) => handleEditableRegionChange(ch, region.editableId, e.target.value)}
                rows={3}
                growing
                style={{ width: '100%' }}
              />
            ) : (
              <Input
                value={region.value}
                onInput={(e: any) => handleEditableRegionChange(ch, region.editableId, e.target.value)}
                style={{ width: '100%' }}
              />
            )}
            {region.maxLength && (
              <div className={`charCount ${region.value.length > region.maxLength ? 'over' : ''}`}>
                {region.value.length} / {region.maxLength}
              </div>
            )}
          </div>
        ))}
        <Button
          design="Default"
          icon="edit"
          onClick={() => navigate(`/flows/${flowId}/edit/channel/${nodeId}/${ch}`)}
          style={{ marginTop: '0.25rem' }}
        >
          Edit {CHANNEL_META[ch].label} Content
        </Button>
      </div>
    );
  };

  const renderChannelPreview = (ch: MessageChannel) => {
    const content = config.channelContents[ch];
    if (!content) return null;

    const hasBody = !!content.body?.trim();
    const hasSubject = !!content.subject?.trim();
    const hasTitle = !!content.title?.trim();
    const hasBlocks = !!(content.blocks && content.blocks.length > 0);

    if (!hasBody && !hasSubject && !hasTitle && !hasBlocks) return null;

    const expandBtn = (
      <div className="msgExpandBtn">
        <Button design="Transparent" icon="resize" onClick={() => setExpandedChannel(ch)}>
          Expand Preview
        </Button>
      </div>
    );

    if (ch === 'email' && hasBlocks) {
      return (
        <div className="inlinePreviewSection">
          <div className="previewCard">
            <div className="previewLabel">Email Preview</div>
          </div>
          <div className="emailPreviewCompact">
            <EmailLivePreview
              subject={content.subject || ''}
              blocks={content.blocks as EmailBlock[]}
            />
          </div>
          {expandBtn}
        </div>
      );
    }

    if (ch === 'email') {
      return (
        <div className="inlinePreviewSection">
          <div className="previewCard">
            <div className="previewLabel">Email Preview</div>
            {hasSubject && <div className="previewSubject">{content.subject}</div>}
            {hasBody && <div className="previewBody">{content.body}</div>}
          </div>
          {expandBtn}
        </div>
      );
    }

    if (ch === 'sms') {
      return (
        <div className="inlinePreviewSection">
          <div className="previewCard">
            <div className="previewLabel">SMS Preview</div>
            <div className="smsBubble">{content.body}</div>
          </div>
          {expandBtn}
        </div>
      );
    }

    if (ch === 'push') {
      return (
        <div className="inlinePreviewSection">
          <div className="previewCard">
            <div className="previewLabel">Push Preview</div>
            {hasTitle && <div className="previewSubject">{content.title}</div>}
            {hasBody && <div className="previewBody">{content.body}</div>}
          </div>
          {expandBtn}
        </div>
      );
    }

    // WhatsApp, RCS, MS Teams, etc.
    return (
      <div className="inlinePreviewSection">
        <div className="previewCard">
          <div className="previewLabel">{CHANNEL_META[ch].label} Preview</div>
          {hasBody && <div className="previewBody">{content.body}</div>}
        </div>
        {expandBtn}
      </div>
    );
  };

  return (
    <div className="sendMessageSettings">
      {/* --- Source material --- */}
      <div className="sourceSection">
        <div className="sourceSectionHeader">
          <Icon name="document-text" style={{ color: 'var(--sapBrandColor)', fontSize: '0.875rem' }} />
          <span>Source Material</span>
        </div>
        <p className="sourceHint">
          Write your message once. It will be adapted to each channel you distribute to.
        </p>

        <div className="settingsField">
          <label>Message Name</label>
          <Input
            value={config.nodeName}
            onInput={(e: any) => updateConfig({ nodeName: e.target.value })}
            placeholder="e.g. Order Confirmation"
            style={{ width: '100%' }}
          />
        </div>

        <div className="settingsField">
          <label>Content</label>
          <TextArea
            value={config.sourceText}
            onInput={(e: any) => handleSourceChange(e.target.value)}
            placeholder="Write your message content here..."
            rows={4}
            growing
            style={{ width: '100%' }}
          />
        </div>
      </div>

      {/* --- Distribution --- */}
      <div className="distributeSection">
        <div className="distributeSectionHeader">
          <Icon name="share-2" style={{ color: 'var(--sapBrandColor)', fontSize: '0.875rem' }} />
          <span>Distribute To</span>
          {config.enabledChannels.length > 0 && (
            <span className="distributeCount">
              {createdCount}/{config.enabledChannels.length} ready
            </span>
          )}
        </div>

        <div className="channelCheckboxGrid">
          {ALL_CHANNELS.map((ch) => {
            const meta = CHANNEL_META[ch];
            const checked = config.enabledChannels.includes(ch);
            const content = config.channelContents[ch];
            const isCreated = content?.status === 'created';
            return (
              <label key={ch} className={`channelCheckboxItem ${checked ? 'channelChecked' : ''}`}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleChannel(ch)}
                />
                <Icon name={meta.icon} style={{ color: meta.color, fontSize: '0.875rem' }} />
                <span>{meta.label}</span>
                {checked && isCreated && (
                  <span className="channelReadyDot" style={{ background: meta.color }} />
                )}
              </label>
            );
          })}
        </div>

        <button className="browseLibraryBtn" onClick={() => setTemplateDialogOpen(true)}>
          <Icon name="library" style={{ fontSize: '0.875rem' }} />
          Browse Library
        </button>
      </div>

      {/* --- Per-channel editable regions --- */}
      {config.enabledChannels.length > 0 && (
        <div className="channelTabs">
          <div className="channelTabBar">
            {config.enabledChannels.map((ch) => {
              const meta = CHANNEL_META[ch];
              const content = config.channelContents[ch];
              const isCreated = content?.status === 'created';
              return (
                <button
                  key={ch}
                  className={`channelTab ${currentTab === ch ? 'channelTabActive' : ''}`}
                  onClick={() => setActiveTab(ch)}
                  style={currentTab === ch ? { borderBottomColor: meta.color, color: meta.color } : undefined}
                >
                  <Icon name={meta.icon} style={{ fontSize: '0.75rem' }} />
                  {meta.label}
                  {/* {isCreated && <span className="tabCheckmark">&#10003;</span>} */}
                </button>
              );
            })}
          </div>

          <div className="channelTabContent">
            {currentTab && renderEditableRegions(currentTab)}
            {currentTab && renderChannelPreview(currentTab)}
          </div>
        </div>
      )}

      {templateDialogOpen && (
        <TemplatePickerDialog
          onSelect={handleTemplateSelect}
          onClose={() => setTemplateDialogOpen(false)}
        />
      )}

      {expandedChannel && config.channelContents[expandedChannel] && (
        <ExpandablePreview
          channel={expandedChannel}
          content={config.channelContents[expandedChannel]!}
          open={true}
          onClose={() => setExpandedChannel(null)}
        />
      )}
    </div>
  );
}
