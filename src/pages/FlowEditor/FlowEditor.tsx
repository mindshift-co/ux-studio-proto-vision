import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  ReactFlowProvider,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Button, Icon, Input, Select, Option } from '@ui5/webcomponents-react';
import { useFlowStore } from '@/store/flowStore';
import { useAppStore } from '@/store/appStore';
import { nodeTypes } from './nodes';
import PlusEdge from './edges/PlusEdge';
import { createNode } from '@/utils/nodeFactory';
import type { FlowNodeType } from '@/types/node';
import type { FlowNodeData } from '@/types/flow';
import SendMessageSettingsPanel from './panels/SendMessageSettingsPanel';
import './FlowEditor.css';

const edgeTypes = { plusEdge: PlusEdge };

const libraryItems: { type: FlowNodeType; label: string; icon: string; color: string; description: string }[] = [
  { type: 'trigger', label: 'Trigger', icon: 'initiative', color: '#0070f2', description: 'Start a flow based on an event' },
  { type: 'sendMessage', label: 'Send Message', icon: 'email', color: '#256f3a', description: 'Email, SMS, Push, WhatsApp, RCS, MS Teams' },
  { type: 'decision', label: 'Decision', icon: 'decision', color: '#e76500', description: 'Branch based on a condition' },
  { type: 'wait', label: 'Wait', icon: 'fob-watch', color: '#6b6b6b', description: 'Pause for a set duration' },
  { type: 'aiAssistant', label: 'AI Assistant', icon: 'ai', color: '#7800a3', description: 'Generate content with AI' },
  { type: 'performAction', label: 'Perform Action', icon: 'action', color: '#1a3e72', description: 'Execute a system action' },
  { type: 'end', label: 'End', icon: 'stop', color: '#bb0000', description: 'Terminate the flow' },
];

/* ── Node Settings Panel ─────────────────────────────────── */

function NodeSettingsPanel() {
  const selectedNodeId = useFlowStore((s) => s.selectedNodeId);
  const nodes = useFlowStore((s) => s.nodes);
  const updateNodeData = useFlowStore((s) => s.updateNodeData);
  const selectNode = useFlowStore((s) => s.selectNode);
  const node = nodes.find((n) => n.id === selectedNodeId);

  if (!node) {
    return (
      <div className="settingsPanel">
        <div className="settingsEmpty">
          <Icon name="touch" style={{ fontSize: '2rem' }} />
          <span>Select a node to edit its settings</span>
        </div>
      </div>
    );
  }

  const data = node.data as FlowNodeData;

  return (
    <div className="settingsPanel">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h3>{data.label}</h3>
        <Button design="Transparent" icon="decline" onClick={() => selectNode(null)} />
      </div>

      <div className="settingsField">
        <label>Label</label>
        <Input
          value={data.label}
          onInput={(e: any) => updateNodeData(node.id, { label: e.target.value })}
          style={{ width: '100%' }}
        />
      </div>

      <div className="settingsField">
        <label>Subtitle</label>
        <Input
          value={data.subtitle || ''}
          onInput={(e: any) => updateNodeData(node.id, { subtitle: e.target.value })}
          style={{ width: '100%' }}
        />
      </div>

      {data.type === 'sendMessage' && (
        <SendMessageSettingsPanel nodeId={node.id} data={data} />
      )}

      {data.type === 'wait' && (
        <>
          <div className="settingsField">
            <label>Duration</label>
            <Input
              type="Number"
              value={String((data.config as any).duration)}
              onInput={(e: any) =>
                updateNodeData(node.id, {
                  config: { ...data.config, duration: Number(e.target.value) },
                })
              }
              style={{ width: '100%' }}
            />
          </div>
          <div className="settingsField">
            <label>Unit</label>
            <Select
              onChange={(e: any) => {
                const unit = e.detail.selectedOption.textContent;
                updateNodeData(node.id, {
                  config: { ...data.config, unit },
                });
              }}
              style={{ width: '100%' }}
            >
              {['minutes', 'hours', 'days'].map((u) => (
                <Option key={u} selected={(data.config as any).unit === u}>
                  {u}
                </Option>
              ))}
            </Select>
          </div>
        </>
      )}

      {data.type === 'decision' && (
        <>
          <div className="settingsField">
            <label>Condition</label>
            <Input
              value={(data.config as any).condition || ''}
              onInput={(e: any) =>
                updateNodeData(node.id, {
                  config: { ...data.config, condition: e.target.value },
                })
              }
              style={{ width: '100%' }}
            />
          </div>
          <div className="settingsField">
            <label>Yes Label</label>
            <Input
              value={(data.config as any).yesLabel || ''}
              onInput={(e: any) =>
                updateNodeData(node.id, {
                  config: { ...data.config, yesLabel: e.target.value },
                })
              }
              style={{ width: '100%' }}
            />
          </div>
          <div className="settingsField">
            <label>No Label</label>
            <Input
              value={(data.config as any).noLabel || ''}
              onInput={(e: any) =>
                updateNodeData(node.id, {
                  config: { ...data.config, noLabel: e.target.value },
                })
              }
              style={{ width: '100%' }}
            />
          </div>
        </>
      )}

      {data.type === 'aiAssistant' && (
        <>
          <div className="settingsField">
            <label>Task</label>
            <Input
              value={(data.config as any).task || ''}
              onInput={(e: any) =>
                updateNodeData(node.id, {
                  config: { ...data.config, task: e.target.value },
                })
              }
              style={{ width: '100%' }}
            />
          </div>
          <div className="settingsField">
            <label>Model</label>
            <Input
              value={(data.config as any).model || ''}
              onInput={(e: any) =>
                updateNodeData(node.id, {
                  config: { ...data.config, model: e.target.value },
                })
              }
              style={{ width: '100%' }}
            />
          </div>
        </>
      )}

      {data.type === 'performAction' && (
        <div className="settingsField">
          <label>Action Type</label>
          <Input
            value={(data.config as any).actionType || ''}
            onInput={(e: any) =>
              updateNodeData(node.id, {
                config: { ...data.config, actionType: e.target.value },
              })
            }
            style={{ width: '100%' }}
          />
        </div>
      )}
    </div>
  );
}

/* ── Node Library Panel ──────────────────────────────────── */

function NodeLibraryPanel() {
  const { screenToFlowPosition, getViewport } = useReactFlow();
  const addNode = useFlowStore((s) => s.addNode);
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = libraryItems.filter(
    (item) =>
      item.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const onDragStart = (event: React.DragEvent<HTMLDivElement>, nodeType: FlowNodeType) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';

    // Create a styled drag image
    const ghost = event.currentTarget.cloneNode(true) as HTMLElement;
    ghost.style.position = 'absolute';
    ghost.style.top = '-1000px';
    ghost.style.opacity = '0.85';
    ghost.style.width = `${event.currentTarget.offsetWidth}px`;
    ghost.style.background = 'var(--sapTile_Background, #fff)';
    ghost.style.borderRadius = '0.5rem';
    ghost.style.boxShadow = '0 4px 16px rgba(0,0,0,0.18)';
    document.body.appendChild(ghost);
    event.dataTransfer.setDragImage(ghost, 20, 20);
    requestAnimationFrame(() => document.body.removeChild(ghost));
  };

  // Click to add: place node in the center of the current viewport
  const handleClickAdd = (nodeType: FlowNodeType) => {
    const viewport = getViewport();
    // Approximate center of the visible canvas
    const centerX = (-viewport.x + window.innerWidth / 2) / viewport.zoom;
    const centerY = (-viewport.y + window.innerHeight / 2) / viewport.zoom;
    const newNode = createNode(nodeType, {
      x: centerX - 100 + Math.random() * 40 - 20,
      y: centerY - 20 + Math.random() * 40 - 20,
    });
    addNode(newNode);
  };

  return (
    <div className="nodeLibrary">
      <h3>Steps</h3>
      <div className="librarySearch">
        <Input
          placeholder="Search steps..."
          icon={<Icon name="search" />}
          value={searchTerm}
          onInput={(e: any) => setSearchTerm(e.target.value)}
          style={{ width: '100%', marginBottom: '0.75rem' }}
        />
      </div>
      <div className="libraryList">
        {filtered.map((item) => (
          <div
            key={item.type}
            className="libraryItem"
            draggable
            onDragStart={(e) => onDragStart(e, item.type)}
            onClick={() => handleClickAdd(item.type)}
            title={`Drag onto canvas or click to add — ${item.description}`}
          >
            <div
              className="libraryItemIcon"
              style={{ background: `color-mix(in srgb, ${item.color} 12%, transparent)` }}
            >
              <Icon name={item.icon} style={{ color: item.color, fontSize: '1rem' }} />
            </div>
            <div className="libraryItemText">
              <span className="libraryItemLabel">{item.label}</span>
              <span className="libraryItemDesc">{item.description}</span>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="libraryEmpty">No steps match "{searchTerm}"</div>
        )}
      </div>
      <div className="libraryHint">
        <Icon name="hint" style={{ fontSize: '0.75rem' }} />
        <span>Drag onto canvas or click to add</span>
      </div>
    </div>
  );
}

/* ── Flow Canvas ─────────────────────────────────────────── */

function FlowCanvas() {
  const { nodes, edges, onNodesChange, onEdgesChange, onConnect, addNode } =
    useFlowStore();
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition } = useReactFlow();

  const onDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      const nodeType = event.dataTransfer.getData('application/reactflow') as FlowNodeType;
      if (!nodeType) return;

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });
      const newNode = createNode(nodeType, position);
      addNode(newNode);
    },
    [screenToFlowPosition, addNode],
  );

  return (
    <div className="editorCanvas" ref={reactFlowWrapper}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes as any}
        edgeTypes={edgeTypes as any}
        onDragOver={onDragOver}
        onDrop={onDrop}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        proOptions={{ hideAttribution: true }}
        defaultEdgeOptions={{ type: 'plusEdge' }}
      >
        <Background gap={20} size={1} />
        <Controls />
        <MiniMap />
      </ReactFlow>
    </div>
  );
}

/* ── Editor (top-level) ──────────────────────────────────── */

function EditorInner() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { flows } = useAppStore();
  const updateFlow = useAppStore((s) => s.updateFlow);
  const { setFlow } = useFlowStore();
  const flowId = useFlowStore((s) => s.flowId);
  const flowNodes = useFlowStore((s) => s.nodes);
  const flowEdges = useFlowStore((s) => s.edges);
  const flow = flows.find((f) => f.id === id);
  const [savedFlash, setSavedFlash] = useState(false);

  useEffect(() => {
    if (flow && flow.id !== flowId) {
      setFlow(flow.id, flow.nodes, flow.edges);
    }
  }, [flow?.id]);

  const handleSave = () => {
    if (!id) return;
    updateFlow(id, flowNodes, flowEdges);
    setSavedFlash(true);
    setTimeout(() => navigate('/flows'), 600);
  };

  const handleDiscard = () => navigate('/flows');

  return (
    <div className="flowEditor">
      {/* Toolbar */}
      <div className="editorToolbar">
        <div className="editorToolbarLeft">
          <Button design="Transparent" icon="nav-back" onClick={() => navigate(`/flows/${id}`)} />
          <span className="editorFlowName">{flow?.name || 'Untitled Flow'}</span>
        </div>
        <div className="editorToolbarRight">
          <Button
            design={savedFlash ? 'Positive' : 'Transparent'}
            icon={savedFlash ? 'accept' : 'save'}
            onClick={handleSave}
            disabled={savedFlash}
          >
            {savedFlash ? 'Saved' : 'Save'}
          </Button>
          <Button design="Transparent" icon="reset" onClick={handleDiscard}>Discard</Button>

          <Button design="Default" icon="lab" onClick={() => navigate(`/flows/${id}/simulate`)}>
            Simulate
          </Button>
          <Button design="Emphasized" icon="activate" onClick={() => navigate(`/flows/${id}/activate`)}>
            Activate
          </Button>
        </div>
      </div>

      <div className="editorBody">
        <NodeLibraryPanel />
        <FlowCanvas />
        <NodeSettingsPanel />
      </div>
    </div>
  );
}

export default function FlowEditor() {
  return (
    <ReactFlowProvider>
      <EditorInner />
    </ReactFlowProvider>
  );
}
