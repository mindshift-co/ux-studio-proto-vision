import { useParams, useNavigate } from 'react-router-dom';
import {
  Button,
  Card,
  CardHeader,
  ObjectStatus,
} from '@ui5/webcomponents-react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  ReactFlowProvider,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useAppStore } from '@/store/appStore';
import { nodeTypes } from '@/pages/FlowEditor/nodes';
import './FlowDisplay.css';

export default function FlowDisplay() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { flows } = useAppStore();
  const flow = flows.find((f) => f.id === id);

  if (!flow) {
    return (
      <div className="flowDisplay">
        <p>Flow not found.</p>
        <Button onClick={() => navigate('/flows')}>Back to Flows</Button>
      </div>
    );
  }

  const statusMap: Record<string, 'Positive' | 'Critical' | 'None' | 'Information'> = {
    active: 'Positive',
    paused: 'Critical',
    draft: 'None',
    completed: 'Information',
  };

  return (
    <div className="flowDisplay">
      <div className="breadcrumbNav">
        <span className="breadcrumbLink" onClick={() => navigate('/')}>Dashboard</span>
        <span>/</span>
        <span className="breadcrumbLink" onClick={() => navigate('/flows')}>Flows</span>
        <span>/</span>
        <span>{flow.name}</span>
      </div>

      <div className="flowDisplayHeader">
        <div className="flowDisplayTitle">
          <h2>{flow.name}</h2>
          <div className="flowDisplayMeta">
            <ObjectStatus
              state={statusMap[flow.status] || 'None'}
              showDefaultIcon
            >
              {flow.status.charAt(0).toUpperCase() + flow.status.slice(1)}
            </ObjectStatus>
            <span>{flow.lob}</span>
            <span>Last modified: {flow.lastModified}</span>
          </div>
        </div>
        <div className="flowDisplayActions">
          <Button design="Emphasized" icon="edit" onClick={() => navigate(`/flows/${id}/edit`)}>
            Edit
          </Button>
          <Button design="Default" icon="duplicate">Duplicate</Button>
          <Button design="Positive" icon="activate" onClick={() => navigate(`/flows/${id}/activate`)}>
            Activate
          </Button>
        </div>
      </div>

      <Card header={<CardHeader titleText="Flow Overview" />}>
        <p style={{ padding: '0 1rem 1rem', color: 'var(--sapContent_LabelColor)', fontSize: '0.875rem' }}>
          {flow.description}
        </p>
      </Card>

      {flow.nodes.length > 0 && (
        <div className="flowThumbnail">
          <ReactFlowProvider>
            <ReactFlow
              nodes={flow.nodes}
              edges={flow.edges}
              nodeTypes={nodeTypes as any}
              nodesDraggable={false}
              nodesConnectable={false}
              elementsSelectable={false}
              panOnDrag={false}
              zoomOnScroll={false}
              zoomOnPinch={false}
              zoomOnDoubleClick={false}
              fitView
              fitViewOptions={{ padding: 0.3 }}
              proOptions={{ hideAttribution: true }}
            >
              <Background gap={20} size={1} />
              <Controls showInteractive={false} />
              <MiniMap />
            </ReactFlow>
          </ReactFlowProvider>
        </div>
      )}

      <div className="flowStatsGrid">
        <Card className="statCard">
          <div style={{ padding: '1rem' }}>
            <p className="statValue">{flow.messagesSent.toLocaleString()}</p>
            <p className="statLabel">Messages Sent</p>
          </div>
        </Card>
        <Card className="statCard">
          <div style={{ padding: '1rem' }}>
            <p className="statValue">{flow.estimatedAudience?.toLocaleString() || '—'}</p>
            <p className="statLabel">Estimated Audience</p>
          </div>
        </Card>
        <Card className="statCard">
          <div style={{ padding: '1rem' }}>
            <p className="statValue">{flow.nodes.length}</p>
            <p className="statLabel">Steps</p>
          </div>
        </Card>
        <Card className="statCard">
          <div style={{ padding: '1rem' }}>
            <p className="statValue">{flow.status === 'active' ? 'Live' : '—'}</p>
            <p className="statLabel">Delivery Status</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
