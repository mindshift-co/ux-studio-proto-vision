import type { AiImpact } from '@/types/analytics';

interface Props {
  data: AiImpact;
}

function Gauge({ value, label, sublabel, color }: { value: number; label: string; sublabel: string; color: string }) {
  const size = 90;
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="aiGaugeItem">
      <svg width={size} height={size} className="aiGaugeSvg">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--sapGroup_ContentBorderColor, #e5e5e5)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 0.5s ease' }}
        />
        <text
          x={size / 2}
          y={size / 2 + 1}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize="18"
          fontWeight="700"
          fill="var(--sapTextColor)"
        >
          {value}%
        </text>
      </svg>
      <span className="aiGaugeLabel">{label}</span>
      <span className="aiGaugeSublabel">{sublabel}</span>
    </div>
  );
}

function formatHours(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

export default function AiAutomationImpact({ data }: Props) {
  return (
    <div className="aiImpactGrid">
      <Gauge value={data.jouleAdoption} label="Joule Adoption" sublabel="Across all flows" color="#0070f2" />
      <Gauge value={data.autonomousResolution} label="Autonomous Resolution" sublabel="Without human handoff" color="#256f3a" />
      <Gauge value={data.contactCenterReduction} label="Contact Center" sublabel="Load reduction" color="#e76500" />
      <div className="aiHoursSaved">
        <span className="aiHoursValue">{formatHours(data.hoursSaved)}</span>
        <span className="aiHoursLabel">Hours Saved</span>
      </div>
    </div>
  );
}
