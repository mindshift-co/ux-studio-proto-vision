import type { FlowAnalytics } from '@/types/flow';

export const dashboardAnalytics: FlowAnalytics = {
  totalFlows: 24,
  activeFlows: 8,
  messagesSent: 142_350,
  openRate: 68.4,
  clickRate: 24.1,
  conversionRate: 12.7,
  recentActivity: [
    { date: '2026-02-27', messages: 4820 },
    { date: '2026-02-28', messages: 5130 },
    { date: '2026-03-01', messages: 4950 },
    { date: '2026-03-02', messages: 5340 },
    { date: '2026-03-03', messages: 5680 },
    { date: '2026-03-04', messages: 5210 },
    { date: '2026-03-05', messages: 3120 },
  ],
  trends: {
    messagesSent: { delta: 8.2, direction: 'up' },
    openRate: { delta: 3.1, direction: 'up' },
    clickRate: { delta: -1.4, direction: 'down' },
    conversionRate: { delta: 0.6, direction: 'up' },
    totalFlows: { delta: 4, direction: 'up' },
    activeFlows: { delta: 2, direction: 'up' },
  },
};
