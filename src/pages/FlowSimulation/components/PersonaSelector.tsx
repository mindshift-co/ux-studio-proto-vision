import { Button, Icon } from '@ui5/webcomponents-react';
import { useSimulationStore } from '@/store/simulationStore';
import { CHANNEL_META } from '@/utils/channelMeta';
import './PersonaSelector.css';

const avatarColors = ['#0070f2', '#256f3a', '#e76500', '#7800a3', '#1a3e72', '#bb0000'];

export default function PersonaSelector() {
  const personas = useSimulationStore((s) => s.personas);
  const paths = useSimulationStore((s) => s.paths);
  const coverage = useSimulationStore((s) => s.coverage);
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
        const allNodeIds = path?.nodeIds || [];
        const otherPaths = paths.filter((p) => p.id !== persona.pathId);
        let startIdx = 0;
        if (otherPaths.length > 0) {
          for (let i = 0; i < allNodeIds.length; i++) {
            const sharedByAll = otherPaths.every((p) => p.nodeIds.includes(allNodeIds[i]));
            if (!sharedByAll) { startIdx = i; break; }
            startIdx = i + 1;
          }
          startIdx = Math.min(startIdx, allNodeIds.length - 1);
        }
        const nodeCount = allNodeIds.length - startIdx;
        const color = avatarColors[index % avatarColors.length];
        const isValidated = coverage.find((c) => c.pathId === persona.pathId)?.validated ?? false;
        const channelMeta = CHANNEL_META[persona.preferredChannel];

        return (
          <div
            key={persona.id}
            className={`personaCard ${isValidated ? 'personaCard--validated' : ''}`}
            onClick={() => selectPersona(persona.id)}
          >
            <div className="personaCardHeader">
              <div className="personaAvatar" style={{ background: color }}>
                {persona.avatar}
              </div>
              <div>
                <div className="personaCardName">
                  {persona.name}
                  {isValidated && (
                    <span className="personaValidatedTick" title="Validated">
                      <Icon name="accept" style={{ fontSize: '0.625rem' }} />
                    </span>
                  )}
                </div>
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
                <span>{nodeCount} steps</span>
                <span className="personaPathDot">·</span>
                <span
                  className="personaPreferredChannel"
                  style={{ color: channelMeta.color }}
                  title={`Prefers ${channelMeta.label}`}
                >
                  <Icon name={channelMeta.icon} style={{ fontSize: '0.6875rem' }} />
                  Prefers {channelMeta.label}
                </span>
              </div>
            </div>
            <div className="personaCardFooter">
              <Button
                design={isValidated ? 'Default' : 'Emphasized'}
                onClick={(e) => { e.stopPropagation(); selectPersona(persona.id); }}
                icon={isValidated ? 'refresh' : undefined}
              >
                {isValidated ? 'Start again' : 'Select & Start'}
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
