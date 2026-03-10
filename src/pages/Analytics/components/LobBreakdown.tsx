import { useState } from 'react';
import { TabContainer, Tab } from '@ui5/webcomponents-react';
import type { LobData } from '@/types/analytics';
import type { LineOfBusiness } from '@/types/flow';

interface Props {
  data: LobData[];
}

const lobColors: Record<LineOfBusiness, string> = {
  Sales: '#0057a3',
  Service: '#a45e00',
  Commerce: '#256f3a',
  Marketing: '#7800a3',
};

function formatNum(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

export default function LobBreakdown({ data }: Props) {
  const [activeLob, setActiveLob] = useState(0);

  return (
    <div>
      <TabContainer
        onTabSelect={(e) => {
          const idx = (e as unknown as { detail: { tab: HTMLElement } }).detail.tab?.dataset.idx;
          if (idx != null) setActiveLob(Number(idx));
        }}
      >
        {data.map((lob, i) => (
          <Tab
            key={lob.lob}
            text={lob.lob}
            data-idx={i}
            selected={activeLob === i}
          />
        ))}
      </TabContainer>
      {data[activeLob] && (
        <div className="lobTabContent">
          <div className="lobMetricsGrid">
            <div className="lobMetricCard">
              <div className="lobMetricValue" style={{ color: lobColors[data[activeLob].lob] }}>
                {formatNum(data[activeLob].messages)}
              </div>
              <div className="lobMetricLabel">Messages</div>
            </div>
            <div className="lobMetricCard">
              <div className="lobMetricValue">{data[activeLob].engagementRate}%</div>
              <div className="lobMetricLabel">Engagement Rate</div>
            </div>
            <div className="lobMetricCard">
              <div className="lobMetricValue">{data[activeLob].conversionRate}%</div>
              <div className="lobMetricLabel">Conversion Rate</div>
            </div>
            <div className="lobMetricCard">
              <div className="lobMetricValue" style={{ color: lobColors[data[activeLob].lob] }}>
                {data[activeLob].specificMetric.value}
              </div>
              <div className="lobMetricLabel">{data[activeLob].specificMetric.label}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
