import { Icon } from '@ui5/webcomponents-react';
import type { TrendData } from '@/types/flow';

interface KpiCardProps {
  icon: string;
  label: string;
  value: string;
  trend?: TrendData;
  tintColor: string;
  sparkData?: number[];
}

function Sparkline({ data, color }: { data: number[]; color: string }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 80;
  const h = 24;
  const points = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((v - min) / range) * h;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <svg width={w} height={h} className="kpiSparkline">
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function KpiCard({
  icon,
  label,
  value,
  trend,
  tintColor,
  sparkData,
}: KpiCardProps) {
  return (
    <div className="kpiMiniCard">
      <div className="kpiMiniIcon" style={{ background: tintColor + '1a' }}>
        <Icon name={icon} style={{ color: tintColor, fontSize: '1.25rem' }} />
      </div>
      <div className="kpiMiniBody">
        <div className="kpiMiniValueRow">
          <span className="kpiMiniValue">{value}</span>
          {trend && (
            <span
              className={`kpiTrendBadge ${trend.direction === 'up' ? 'trendUp' : trend.direction === 'down' ? 'trendDown' : ''}`}
            >
              {trend.direction === 'up' ? '↑' : trend.direction === 'down' ? '↓' : '→'}
              {Math.abs(trend.delta)}%
            </span>
          )}
        </div>
        <span className="kpiMiniLabel">{label}</span>
        {/* {sparkData && <Sparkline data={sparkData} color={tintColor} />} */}
      </div>
    </div>
  );
}
