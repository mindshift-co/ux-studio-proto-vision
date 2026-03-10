import KpiCard from '@/pages/Dashboard/components/KpiCard';
import type { AnalyticsKpi } from '@/types/analytics';

interface Props {
  kpis: AnalyticsKpi;
}

export default function AnalyticsKpiRow({ kpis }: Props) {
  return (
    <div className="analyticsKpiRow">
      <KpiCard
        icon="shipping-status"
        label="Delivery Rate"
        value={`${kpis.deliveryRate}%`}
        trend={kpis.trends.deliveryRate}
        tintColor="#0070f2"
      />
      <KpiCard
        icon="target-group"
        label="Engagement Rate"
        value={`${kpis.engagementRate}%`}
        trend={kpis.trends.engagementRate}
        tintColor="#256f3a"
      />
      <KpiCard
        icon="workflow-tasks"
        label="Active Flows"
        value={String(kpis.activeFlows)}
        trend={kpis.trends.activeFlows}
        tintColor="#e76500"
      />
      <KpiCard
        icon="document-text"
        label="Content Utilized"
        value={String(kpis.contentUtilization)}
        trend={kpis.trends.contentUtilization}
        tintColor="#a100c2"
      />
      <KpiCard
        icon="time-account"
        label="Hours Saved"
        value={kpis.timeSavedHours >= 1000 ? `${(kpis.timeSavedHours / 1000).toFixed(1)}k` : String(kpis.timeSavedHours)}
        trend={kpis.trends.timeSavedHours}
        tintColor="#046c7a"
      />
    </div>
  );
}
