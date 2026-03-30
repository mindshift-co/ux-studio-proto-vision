import { Button } from '@ui5/webcomponents-react';
import { useSimulationStore } from '@/store/simulationStore';
import './StepControls.css';

export default function StepControls() {
  const currentStepIndex = useSimulationStore((s) => s.currentStepIndex);
  const startStepIndex = useSimulationStore((s) => s.startStepIndex);
  const activePath = useSimulationStore((s) => s.activePath);
  const nextStep = useSimulationStore((s) => s.nextStep);
  const prevStep = useSimulationStore((s) => s.prevStep);
  const markPathValidated = useSimulationStore((s) => s.markPathValidated);

  if (!activePath) return null;

  const total = activePath.nodeIds.length;
  const isFirst = currentStepIndex <= startStepIndex;
  const isLast = currentStepIndex === total - 1;
  const relativeStep = currentStepIndex - startStepIndex + 1;
  const relativeTotal = total - startStepIndex;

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
      <span className="stepCounter">Step {relativeStep} of {relativeTotal}</span>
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
