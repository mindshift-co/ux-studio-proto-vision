import { Button, Icon } from '@ui5/webcomponents-react';
import { useSimulationStore } from '@/store/simulationStore';
import './PersonaSelector.css';

const avatarColors = ['#0070f2', '#256f3a', '#e76500', '#7800a3', '#1a3e72', '#bb0000'];

export default function PersonaSelector() {
  const personas = useSimulationStore((s) => s.personas);
  const paths = useSimulationStore((s) => s.paths);
  const selectPersona = useSimulationStore((s) => s.selectPersona);

  return (
    <div className="personaSelector">
      <div className="personaSelectorTitle">
        <h3>Test Personas</h3>
        <span className="aiBadge">
          <Icon name="ai" style={{ fontSize: '0.625rem' }} />
          AI Generated
        </span>
      </div>
      <p className="personaSelectorDesc">
        Each persona represents a unique path through the flow. Select one to start the walkthrough.
      </p>

      {personas.map((persona, index) => {
        const path = paths.find((p) => p.id === persona.pathId);
        const nodeCount = path?.nodeIds.length || 0;
        const color = avatarColors[index % avatarColors.length];

        return (
          <div key={persona.id} className="personaCard" onClick={() => selectPersona(persona.id)}>
            <div className="personaCardHeader">
              <div className="personaAvatar" style={{ background: color }}>
                {persona.avatar}
              </div>
              <div>
                <div className="personaCardName">{persona.name}</div>
                <div className="personaCardDesc">{persona.description}</div>
              </div>
            </div>
            <div className="personaCardBody">
              <div className="personaAttributes">
                {persona.attributes.map((attr) => (
                  <span key={attr.key} className="personaChip">{attr.displayLabel}</span>
                ))}
              </div>
              <div className="personaPathInfo">
                <Icon name="workflow-tasks" style={{ fontSize: '0.6875rem' }} />
                <span>{nodeCount} steps in this path</span>
              </div>
            </div>
            <div className="personaCardFooter">
              <Button design="Emphasized" onClick={(e) => { e.stopPropagation(); selectPersona(persona.id); }}>
                Select & Start
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
