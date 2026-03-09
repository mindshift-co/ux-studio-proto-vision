import { Icon } from '@ui5/webcomponents-react';
import { useSimulationStore } from '@/store/simulationStore';
import type { PathCoverage } from '@/types/simulation';
import './CoverageTracker.css';

export default function CoverageTracker() {
  const coverage = useSimulationStore((s) => s.coverage);
  const paths = useSimulationStore((s) => s.paths);
  const personas = useSimulationStore((s) => s.personas);

  const validated = coverage.filter((c) => c.validated).length;
  const total = coverage.length;
  const pct = total > 0 ? (validated / total) * 100 : 0;
  const allDone = validated === total && total > 0;

  const getPathName = (cov: PathCoverage) => {
    const persona = personas.find((p) => p.pathId === cov.pathId);
    const path = paths.find((p) => p.id === cov.pathId);
    if (persona) return persona.name.split(' — ')[0] + "'s path";
    if (path) return `Path ${path.id.replace('path-', '')}`;
    return cov.pathId;
  };

  return (
    <div className="coverageTracker">
      <div className="coverageHeader">
        <span className="coverageTitle">Path Coverage</span>
        <span className="coverageCount">{validated} of {total} validated</span>
      </div>
      <div className="coverageBar">
        <div className="coverageBarFill" style={{ width: `${pct}%` }} />
      </div>
      <div className="coverageList">
        {coverage.map((cov) => (
          <div key={cov.pathId} className="coverageItem">
            <div className={`coverageIcon ${cov.validated ? 'validated' : 'pending'}`}>
              {cov.validated && <Icon name="accept" style={{ fontSize: '0.625rem', color: '#fff' }} />}
            </div>
            <span>{getPathName(cov)}</span>
          </div>
        ))}
      </div>
      {allDone && (
        <div className="coverageBanner">
          All paths validated — flow is ready for deployment
        </div>
      )}
    </div>
  );
}
