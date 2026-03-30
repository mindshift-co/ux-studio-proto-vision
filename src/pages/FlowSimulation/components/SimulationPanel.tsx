import { Button, Icon } from '@ui5/webcomponents-react';
import { useSimulationStore } from '@/store/simulationStore';
import PersonaSelector from './PersonaSelector';
import StepExplanationCard from './StepExplanationCard';
import StepControls from './StepControls';
import CoverageTracker from './CoverageTracker';
import './SimulationPanel.css';

export default function SimulationPanel() {
  const status = useSimulationStore((s) => s.status);
  const activePersonaId = useSimulationStore((s) => s.activePersonaId);
  const personas = useSimulationStore((s) => s.personas);
  const activePath = useSimulationStore((s) => s.activePath);
  const startStepIndex = useSimulationStore((s) => s.startStepIndex);
  const resetSimulation = useSimulationStore((s) => s.resetSimulation);

  const persona = personas.find((p) => p.id === activePersonaId);

  return (
    <div className="simPanel">
      <div className="simPanelContent">
        {status === 'idle' && (
          <>
            <PersonaSelector />
          </>
        )}

        {(status === 'running' || status === 'paused') && persona && (
          <>
            <div className="simPersonaBadge">
              <div className="simPersonaBadgeAvatar">{persona.avatar}</div>
              <div className="simPersonaBadgeInfo">
                <div className="simPersonaBadgeName">{persona.name}</div>
                <div className="simPersonaBadgePath">
                  {(activePath?.nodeIds.length ?? 0) - startStepIndex} steps &middot; {activePath?.branchChoices.length} decision{activePath?.branchChoices.length !== 1 ? 's' : ''}
                </div>
              </div>
            </div>
            <StepExplanationCard />
          </>
        )}

        {status === 'completed' && (
          <div className="simCompletionCard">
            <div className="simCompletionIcon">
              <Icon name="message-success" style={{ fontSize: '3rem', color: '#256f3a' }} />
            </div>
            <div className="simCompletionTitle">All Paths Validated</div>
            <div className="simCompletionDesc">
              Every path through this flow has been tested. The flow is ready for deployment.
            </div>
            <Button design="Default" onClick={resetSimulation}>
              Select Another Persona
            </Button>
          </div>
        )}
      </div>

      {(status === 'running' || status === 'paused') && <StepControls />}
      <CoverageTracker />
    </div>
  );
}
