import type { FunnelStage } from '@/types/analytics';

const colors = ['#0070f2', '#2196f3', '#42a5f5', '#64b5f6', '#90caf9'];

interface Props {
  data: FunnelStage[];
}

function formatNum(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

export default function EngagementFunnel({ data }: Props) {
  const max = data[0]?.value || 1;

  return (
    <div className="funnelList">
      {data.map((stage, i) => {
        const pct = (stage.value / max) * 100;
        const dropoff = i > 0 ? (((data[i - 1].value - stage.value) / data[i - 1].value) * 100).toFixed(1) : null;
        return (
          <div key={stage.label} className="funnelRow">
            <span className="funnelLabel">{stage.label}</span>
            <div className="funnelBarTrack">
              <div
                className="funnelBar"
                style={{ width: `${pct}%`, background: colors[i] || colors[0] }}
              >
                <span className="funnelBarValue">{formatNum(stage.value)}</span>
              </div>
            </div>
            <span className="funnelDropoff">
              {dropoff ? `−${dropoff}%` : ''}
            </span>
          </div>
        );
      })}
    </div>
  );
}
