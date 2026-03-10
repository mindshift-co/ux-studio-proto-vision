import { useState, useRef } from 'react';
import type { TrendPoint } from '@/types/analytics';

interface Props {
  data: TrendPoint[];
}

const SERIES = [
  { key: 'deliveryRate' as const, label: 'Delivery Rate', color: '#0070f2' },
  { key: 'openRate' as const, label: 'Open Rate', color: '#256f3a' },
  { key: 'clickRate' as const, label: 'Click Rate', color: '#e76500' },
];

const PAD = { top: 16, right: 16, bottom: 28, left: 40 };

export default function TrendChart({ data }: Props) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const W = 420;
  const H = 200;
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;

  // compute min/max across all series
  let min = Infinity;
  let max = -Infinity;
  for (const pt of data) {
    for (const s of SERIES) {
      const v = pt[s.key];
      if (v < min) min = v;
      if (v > max) max = v;
    }
  }
  const range = max - min || 1;
  // add padding to range
  min = Math.max(0, min - range * 0.1);
  max = max + range * 0.1;
  const displayRange = max - min;

  function x(i: number) {
    return PAD.left + (data.length === 1 ? plotW / 2 : (i / (data.length - 1)) * plotW);
  }
  function y(v: number) {
    return PAD.top + plotH - ((v - min) / displayRange) * plotH;
  }

  // Y-axis grid lines
  const gridCount = 4;
  const gridLines = Array.from({ length: gridCount + 1 }, (_, i) => {
    const val = min + (displayRange / gridCount) * i;
    return { val, yPos: y(val) };
  });

  function handleMouseMove(e: React.MouseEvent<SVGSVGElement>) {
    const svg = svgRef.current;
    if (!svg || data.length === 0) return;
    const rect = svg.getBoundingClientRect();
    const mouseX = ((e.clientX - rect.left) / rect.width) * W;
    const relX = mouseX - PAD.left;
    const idx = Math.round((relX / plotW) * (data.length - 1));
    setHoverIdx(Math.max(0, Math.min(data.length - 1, idx)));
  }

  return (
    <div className="trendChartWrap">
      <div style={{ position: 'relative' }}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="trendChartSvg"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverIdx(null)}
        >
          {/* Grid lines */}
          {gridLines.map((g, i) => (
            <g key={i}>
              <line
                x1={PAD.left}
                x2={W - PAD.right}
                y1={g.yPos}
                y2={g.yPos}
                stroke="var(--sapGroup_ContentBorderColor, #e5e5e5)"
                strokeDasharray="3,3"
              />
              <text
                x={PAD.left - 4}
                y={g.yPos + 3}
                textAnchor="end"
                fontSize="9"
                fill="var(--sapContent_LabelColor, #666)"
              >
                {g.val.toFixed(0)}%
              </text>
            </g>
          ))}

          {/* X-axis labels */}
          {data.map((pt, i) => (
            <text
              key={i}
              x={x(i)}
              y={H - 4}
              textAnchor="middle"
              fontSize="9"
              fill="var(--sapContent_LabelColor, #666)"
            >
              {pt.label}
            </text>
          ))}

          {/* Lines */}
          {SERIES.map((s) => {
            const points = data.map((pt, i) => `${x(i)},${y(pt[s.key])}`).join(' ');
            return (
              <polyline
                key={s.key}
                points={points}
                fill="none"
                stroke={s.color}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            );
          })}

          {/* Hover indicator */}
          {hoverIdx != null && (
            <>
              <line
                x1={x(hoverIdx)}
                x2={x(hoverIdx)}
                y1={PAD.top}
                y2={H - PAD.bottom}
                stroke="var(--sapContent_LabelColor, #999)"
                strokeDasharray="3,3"
              />
              {SERIES.map((s) => (
                <circle
                  key={s.key}
                  cx={x(hoverIdx)}
                  cy={y(data[hoverIdx][s.key])}
                  r={4}
                  fill={s.color}
                  stroke="#fff"
                  strokeWidth={2}
                />
              ))}
            </>
          )}
        </svg>

        {/* Tooltip */}
        {hoverIdx != null && (
          <div
            className="trendTooltip"
            style={{
              left: `${(x(hoverIdx) / W) * 100}%`,
              top: 0,
              transform: 'translateX(-50%)',
            }}
          >
            <div className="trendTooltipLabel">{data[hoverIdx].label}</div>
            {SERIES.map((s) => (
              <div key={s.key} className="trendTooltipRow">
                <span className="trendLegendDot" style={{ background: s.color }} />
                {s.label}: {data[hoverIdx][s.key]}%
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="trendLegend">
        {SERIES.map((s) => (
          <span key={s.key} className="trendLegendItem">
            <span className="trendLegendDot" style={{ background: s.color }} />
            {s.label}
          </span>
        ))}
      </div>
    </div>
  );
}
