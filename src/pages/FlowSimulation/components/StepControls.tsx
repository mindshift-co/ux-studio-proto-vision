import { Button } from '@ui5/webcomponents-react';
import { useSimulationStore } from '@/store/simulationStore';
import './StepControls.css';

export default function StepControls() {
  const currentStepIndex = useSimulationStore((s) => s.currentStepIndex);
  const activePath = useSimulationStore((s) => s.activePath);
  const nextStep = useSimulationStore((s) => s.nextStep);
  const prevStep = useSimulationStore((s) => s.prevStep);
  const markPathValidated = useSimulationStore((s) => s.markPathValidated);

  if (!activePath) return null;

  const total = activePath.nodeIds.length;
  const isFirst = currentStepIndex === 0;
  const isLast = currentStepIndex === total - 1;

  return (
    <div className="stepControls">
      <Button
        design="Transparent"
        icon="navigation-left-arrow"
        onClick={prevStep}
        disabled={isFirst}
      >
        Prev
      </Button>
      <span className="stepCounter">Step {currentStepIndex + 1} of {total}</span>
      {isLast ? (
        <Button
          design="Emphasized"
          icon="accept"
          onClick={() => markPathValidated(activePath.id)}
          style={{ background: '#256f3a', borderColor: '#256f3a' }}
        >
          Mark as Validated
        </Button>
      ) : (
        <Button
          design="Default"
          icon="navigation-right-arrow"
          onClick={nextStep}
        >
          Next
        </Button>
      )}
    </div>
  );
}
