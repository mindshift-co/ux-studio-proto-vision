import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Input, Icon, TextArea, Button } from '@ui5/webcomponents-react';
import type { FlowNodeData } from '@/types/flow';
import type { SendMessageNodeConfig, MessageChannel, ChannelContent, } from '@/types/node';
import type { EditableRegion } from '@/types/channelContent';
import { ALL_CHANNELS, CHANNEL_META } from '@/utils/channelMeta';
import { useFlowStore } from '@/store/flowStore';
import { migrateSendMessageConfig } from '@/utils/migrateConfig';
import { syncEditableValueToContent } from '@/pages/ChannelEditor/utils/editableRegionUtils';
import { generateSourceDrafts, adaptForChannel } from '@/utils/jouleContentGen';
import ChannelInlinePreview from '@/components/ChannelPreview/ChannelInlinePreview';
import TemplatePickerDialog from './TemplatePickerDialog';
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
  const [jouleDraftsOpen, setJouleDraftsOpen] = useState(false);
  const [jouleDraftsLoading, setJouleDraftsLoading] = useState(false);
  const [jouleDrafts, setJouleDrafts] = useState<string[]>([]);
  const [adaptingChannel, setAdaptingChannel] = useState<MessageChannel | null>(null);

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

  const handleJouleGenerate = () => {
    setJouleDraftsOpen(true);
    setJouleDraftsLoading(true);
    setJouleDrafts([]);
    setTimeout(() => {
      setJouleDrafts(generateSourceDrafts(config.nodeName));
      setJouleDraftsLoading(false);
    }, 1200);
  };

  const handleJouleRegenerate = () => {
    setJouleDraftsLoading(true);
    setJouleDrafts([]);
    setTimeout(() => {
      const drafts = generateSourceDrafts(config.nodeName);
      // Reorder so the user gets a different first option on regenerate.
      setJouleDrafts([drafts[1] || drafts[0], drafts[0]]);
      setJouleDraftsLoading(false);
    }, 1200);
  };

  const handleJouleDraftPick = (draft: string) => {
    handleSourceChange(draft);
    setJouleDraftsOpen(false);
  };

  const handleAdaptForChannel = (ch: MessageChannel) => {
    setAdaptingChannel(ch);
    setTimeout(() => {
      const patch = adaptForChannel(config.sourceText, ch, config.nodeName);
      const existing = config.channelContents[ch] || { status: 'placeholder' as const, body: '' };
      updateConfig({
        channelContents: {
          ...config.channelContents,
          [ch]: { ...existing, ...patch } as ChannelContent,
        },
      });
      setAdaptingChannel(null);
    }, 800);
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

  const renderChannelTab = (ch: MessageChannel) => {
    const content = config.channelContents[ch];
    const regions: EditableRegion[] = content?.editableRegions || [];
    const hasSource = !!config.sourceText.trim();
    const isAdapting = adaptingChannel === ch;
    const hasContent = !!(
      content?.body?.trim() ||
      content?.subject?.trim() ||
      content?.title?.trim() ||
      (content?.blocks && content.blocks.length > 0)
    );

    return (
      <div className="channelTabContentInner">
        {/* Channel-true preview — always visible, even when content is sparse */}
        <ChannelInlinePreview channel={ch} content={content} />

        {/* Action row */}
        <div className="channelTabActionsRow">
          {hasSource && !hasContent && (
            <button
              className="jouleSparkleBtn"
              onClick={() => handleAdaptForChannel(ch)}
              disabled={isAdapting}
            >
              <Icon name={isAdapting ? 'pending' : 'da'} style={{ fontSize: '0.75rem' }} />
              {isAdapting ? 'Adapting…' : `Adapt for ${CHANNEL_META[ch].label}`}
            </button>
          )}
          {hasContent && (
            <Button
              design="Transparent"
              icon="resize"
              onClick={() => setExpandedChannel(ch)}
            >
              Expand
            </Button>
          )}
          <Button
            design="Default"
            icon="edit"
            onClick={() => navigate(`/flows/${flowId}/edit/channel/${nodeId}/${ch}`)}
          >
            Open editor
          </Button>
        </div>

        {/* Editable regions, if defined */}
        {regions.length > 0 && (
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
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="sendMessageSettings">
      {/* --- Message --- */}
      <div className="sourceSection">
        <div className="sourceSectionHeader">
          <Icon name="document-text" style={{ color: 'var(--sapBrandColor)', fontSize: '0.875rem' }} />
          <span>Message</span>
        </div>
        <p className="sourceHint">
          Write your message once. It will be adapted to each channel you distribute to.
        </p>

        <div className="settingsField">
          <label>Title</label>
          <Input
            value={config.nodeName}
            onInput={(e: any) => updateConfig({ nodeName: e.target.value })}
            placeholder="e.g. Order Confirmation"
            style={{ width: '100%' }}
          />
        </div>

        <div className="settingsField">
          <div className="sourceContentLabelRow">
            <label>Content</label>
            <button
              className="jouleSparkleBtn"
              onClick={handleJouleGenerate}
              disabled={jouleDraftsLoading}
              title="Generate with Joule"
            >
              <Icon name="da" style={{ fontSize: '0.75rem' }} />
              Generate with Joule
            </button>
          </div>
          <TextArea
            value={config.sourceText}
            onInput={(e: any) => handleSourceChange(e.target.value)}
            placeholder="Write your message content here..."
            rows={4}
            growing
            style={{ width: '100%' }}
          />
          {jouleDraftsOpen && (
            <div className="jouleDraftsPanel">
              <div className="jouleDraftsPanelHeader">
                <Icon name="da" style={{ color: '#5d36ff', fontSize: '0.875rem' }} />
                <span>{jouleDraftsLoading ? 'Joule is drafting…' : 'Pick a draft, or refine'}</span>
                <button
                  className="jouleDraftsCloseBtn"
                  onClick={() => setJouleDraftsOpen(false)}
                  aria-label="Close"
                >
                  <Icon name="decline" style={{ fontSize: '0.75rem' }} />
                </button>
              </div>
              {jouleDraftsLoading && (
                <div className="jouleDraftsLoading">
                  <div className="jouleSpinner">
                    <span /><span /><span />
                  </div>
                </div>
              )}
              {!jouleDraftsLoading && jouleDrafts.length > 0 && (
                <div className="jouleDraftsList">
                  {jouleDrafts.map((draft, i) => (
                    <button
                      key={i}
                      className="jouleDraftCard"
                      onClick={() => handleJouleDraftPick(draft)}
                    >
                      <div className="jouleDraftIndex">Option {i + 1}</div>
                      <div className="jouleDraftBody">{draft}</div>
                    </button>
                  ))}
                  <button className="jouleDraftsRegenBtn" onClick={handleJouleRegenerate}>
                    <Icon name="refresh" style={{ fontSize: '0.75rem' }} />
                    Try again
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sources placeholder — demo-only affordance for uploads */}
        <div className="settingsField">
          <label>Sources <span className="sourcesOptional">(optional)</span></label>
          <div
            className="sourcesDropZone"
            role="button"
            tabIndex={0}
            onClick={(e) => e.preventDefault()}
            title="Coming soon"
          >
            <Icon name="attachment" />
            <div className="sourcesDropZoneText">
              <strong>Drop a brief, image, or doc</strong>
              <span>or click to browse — Joule will use it to write better content</span>
            </div>
          </div>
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
            {currentTab && renderChannelTab(currentTab)}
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
