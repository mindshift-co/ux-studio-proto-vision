import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Button,
  Card,
  CardHeader,
  Icon,
  BusyIndicator,
  MessageStrip,
} from '@ui5/webcomponents-react';
import { useAppStore } from '@/store/appStore';
import { mockDelay } from '@/utils/mockDelay';
import './FlowActivation.css';

export default function FlowActivation() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { flows, updateFlowStatus } = useAppStore();
  const flow = flows.find((f) => f.id === id);

  const [activating, setActivating] = useState(false);
  const [activated, setActivated] = useState(false);

  const handleActivate = async () => {
    setActivating(true);
    await mockDelay(1500);
    if (id) updateFlowStatus(id, 'active');
    setActivating(false);
    setActivated(true);
  };

  if (!flow) {
    return (
      <div className="flowActivation">
        <p>Flow not found.</p>
        <Button onClick={() => navigate('/flows')}>Back to Flows</Button>
      </div>
    );
  }

  if (activated) {
    return (
      <div className="flowActivation">
        <div className="successState">
          <div className="successIcon">
            <Icon name="accept" style={{ color: '#fff', fontSize: '2.5rem' }} />
          </div>
          <h2>Flow Activated!</h2>
          <p>
            "{flow.name}" is now live and will begin processing engagements immediately.
          </p>
          <MessageStrip design="Positive" hideCloseButton style={{ marginBottom: '1.5rem', textAlign: 'left' }}>
            Your flow is active. {flow.estimatedAudience?.toLocaleString() || 0} customers are in the target audience.
          </MessageStrip>
          <div className="activationActions">
            <Button design="Emphasized" onClick={() => navigate('/')}>
              Back to Dashboard
            </Button>
            <Button design="Default" onClick={() => navigate(`/flows/${id}`)}>
              View Flow
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flowActivation">
      <div className="breadcrumbNav">
        <span className="breadcrumbLink" onClick={() => navigate('/')}>Dashboard</span>
        <span>/</span>
        <span className="breadcrumbLink" onClick={() => navigate('/flows')}>Flows</span>
        <span>/</span>
        <span className="breadcrumbLink" onClick={() => navigate(`/flows/${id}`)}>Flow</span>
        <span>/</span>
        <span>Activate</span>
      </div>

      <div className="activationConfirm">
        <Icon name="activate" className="activationIcon" />
        <h2>Ready to Activate</h2>
        <p style={{ color: 'var(--sapContent_LabelColor)', maxWidth: '500px', margin: '0.5rem auto 0' }}>
          Once activated, this flow will begin sending messages to your target audience. Please review the details below.
        </p>
      </div>

      <Card header={<CardHeader titleText="Activation Summary" />}>
        <div className="summaryGrid">
          <div className="summaryItem">
            <p className="summaryLabel">Flow Name</p>
            <p className="summaryValue">{flow.name}</p>
          </div>
          <div className="summaryItem">
            <p className="summaryLabel">Line of Business</p>
            <p className="summaryValue">{flow.lob}</p>
          </div>
          <div className="summaryItem">
            <p className="summaryLabel">Estimated Audience</p>
            <p className="summaryValue">{flow.estimatedAudience?.toLocaleString() || '—'}</p>
          </div>
          <div className="summaryItem">
            <p className="summaryLabel">Steps</p>
            <p className="summaryValue">{flow.nodes.length}</p>
          </div>
          <div className="summaryItem">
            <p className="summaryLabel">Schedule</p>
            <p className="summaryValue">Immediate</p>
          </div>
          <div className="summaryItem">
            <p className="summaryLabel">Status</p>
            <p className="summaryValue">{flow.status.charAt(0).toUpperCase() + flow.status.slice(1)} → Active</p>
          </div>
        </div>
      </Card>

      <div className="activationActions">
        <Button design="Default" onClick={() => navigate(`/flows/${id}`)}>
          Cancel
        </Button>
        <BusyIndicator active={activating} size="S">
          <Button design="Emphasized" icon="activate" onClick={handleActivate} disabled={activating}>
            {activating ? 'Activating...' : 'Activate Now'}
          </Button>
        </BusyIndicator>
      </div>
    </div>
  );
}
