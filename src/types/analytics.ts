import type { LineOfBusiness, TrendData } from './flow';

export type TimeRange = '7d' | '30d' | '90d' | '12m';

export interface AnalyticsKpi {
  deliveryRate: number;
  engagementRate: number;
  activeFlows: number;
  contentUtilization: number;
  timeSavedHours: number;
  trends: {
    deliveryRate: TrendData;
    engagementRate: TrendData;
    activeFlows: TrendData;
    contentUtilization: TrendData;
    timeSavedHours: TrendData;
  };
}

export interface FunnelStage {
  label: string;
  value: number;
}

export interface TrendPoint {
  label: string;
  deliveryRate: number;
  openRate: number;
  clickRate: number;
}

export interface ChannelData {
  channel: string;
  icon: string;
  sent: number;
  openRate: number;
  clickRate: number;
  conversionRate: number;
  color: string;
}

export interface LobData {
  lob: LineOfBusiness;
  messages: number;
  engagementRate: number;
  conversionRate: number;
  specificMetric: { label: string; value: string };
}

export interface AiImpact {
  jouleAdoption: number;
  autonomousResolution: number;
  contactCenterReduction: number;
  hoursSaved: number;
}

export interface TopFlow {
  id: string;
  rank: number;
  name: string;
  lob: LineOfBusiness;
  sent: number;
  openRate: number;
  conversionRate: number;
  engagementScore: number;
}

export interface AnalyticsData {
  kpis: AnalyticsKpi;
  funnel: FunnelStage[];
  trends: TrendPoint[];
  channels: ChannelData[];
  lobBreakdown: LobData[];
  aiImpact: AiImpact;
  topFlows: TopFlow[];
}
