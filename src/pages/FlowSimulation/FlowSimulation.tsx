import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ReactFlowProvider } from '@xyflow/react';
import { Button, Icon } from '@ui5/webcomponents-react';
import { useAppStore } from '@/store/appStore';
import { useSimulationStore } from '@/store/simulationStore';
import SimulationCanvas from './components/SimulationCanvas';
import SimulationPanel from './components/SimulationPanel';
import './FlowSimulation.css';

function SimulationInner() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const flows = useAppStore((s) => s.flows);
  const flow = flows.find((f) => f.id === id);

  const analyzeFlow = useSimulationStore((s) => s.analyzeFlow);
  const resetSimulation = useSimulationStore((s) => s.resetSimulation);
  const coverage = useSimulationStore((s) => s.coverage);
  const flowId = useSimulationStore((s) => s.flowId);

  useEffect(() => {
    if (flow && flow.id !== flowId) {
      analyzeFlow(flow.id, flow.nodes, flow.edges);
    }
  }, [flow?.id]);

  const validated = coverage.filter((c) => c.validated).length;
  const total = coverage.length;
  const allDone = validated === total && total > 0;

  return (
    <div className="flowSimulation">
      {/* Toolbar */}
      <div className="simToolbar">
        <div className="simToolbarLeft">
          <Button design="Transparent" icon="nav-back" onClick={() => navigate(`/flows/${id}/edit`)} />
          <span className="simToolbarTitle">
            {flow?.name || 'Untitled Flow'}
            <span className="simToolbarSubtitle"> — Simulation</span>
          </span>
        </div>
        <div className="simToolbarRight">
          <span className={`simCoverageBadge ${allDone ? 'allValidated' : ''}`}>
            <Icon name="complete" style={{ fontSize: '0.75rem' }} />
            {validated}/{total} paths
          </span>
          <Button design="Transparent" icon="reset" onClick={resetSimulation}>
            Reset
          </Button>
          <Button design="Default" onClick={() => navigate(`/flows/${id}/edit`)}>
            Exit
          </Button>
        </div>
      </div>

      {/* Body: split screen */}
      <div className="simBody">
        <SimulationCanvas />
        <div className="simPanelArea">
          <SimulationPanel />
        </div>
      </div>
    </div>
  );
}

export default function FlowSimulation() {
  return (
    <ReactFlowProvider>
      <SimulationInner />
    </ReactFlowProvider>
  );
}
