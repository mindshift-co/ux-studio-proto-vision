import { useState } from 'react';
import { Card, CardHeader } from '@ui5/webcomponents-react';
import type { TimeRange } from '@/types/analytics';
import { getAnalyticsData } from '@/mock/analyticsPage';
import TimeRangeSelector from './components/TimeRangeSelector';
import AnalyticsKpiRow from './components/AnalyticsKpiRow';
import EngagementFunnel from './components/EngagementFunnel';
import TrendChart from './components/TrendChart';
import ChannelPerformance from './components/ChannelPerformance';
import LobBreakdown from './components/LobBreakdown';
import AiAutomationImpact from './components/AiAutomationImpact';
import TopFlowsTable from './components/TopFlowsTable';
import './Analytics.css';

export default function Analytics() {
  const [timeRange, setTimeRange] = useState<TimeRange>('30d');
  const data = getAnalyticsData(timeRange);

  return (
    <div className="analyticsPage">
      {/* Header */}
      <div className="analyticsHeader">
        <h1 className="analyticsTitle">Analytics</h1>
        <TimeRangeSelector value={timeRange} onChange={setTimeRange} />
      </div>

      {/* Hero KPI Row */}
      <AnalyticsKpiRow kpis={data.kpis} />

      {/* Two-Column Grid */}
      <div className="analyticsGrid">
        {/* Left Column */}
        <div className="analyticsCol">
          <Card header={<CardHeader titleText="Engagement Funnel" />}>
            <EngagementFunnel data={data.funnel} />
          </Card>

          <Card header={<CardHeader titleText="Line of Business Breakdown" />}>
            <LobBreakdown data={data.lobBreakdown} />
          </Card>
        </div>

        {/* Right Column */}
        <div className="analyticsCol">
          <Card header={<CardHeader titleText="Engagement Trends" />}>
            <TrendChart data={data.trends} />
          </Card>

          <Card header={<CardHeader titleText="Channel Performance" />}>
            <ChannelPerformance data={data.channels} />
          </Card>
        </div>
      </div>

      {/* Full-Width: AI & Automation Impact */}
      <div className="aiImpactSection">
        <Card header={<CardHeader titleText="AI & Automation Impact" />}>
          <AiAutomationImpact data={data.aiImpact} />
        </Card>
      </div>

      {/* Full-Width: Top Performing Flows */}
      <div className="topFlowsSection">
        <Card header={<CardHeader titleText="Top Performing Flows" />}>
          <TopFlowsTable data={data.topFlows} />
        </Card>
      </div>
    </div>
  );
}
