export interface AiSuggestion {
  id: string;
  severity: 'warning' | 'success' | 'info';
  title: string;
  description: string;
  actionLabel?: string;
  actionRoute?: string;
}

export const aiSuggestions: AiSuggestion[] = [
  {
    id: 'ai-1',
    severity: 'warning',
    title: 'Cart Recovery conversion dropped 23%',
    description:
      'Conversion rate for Cart Recovery flow fell from 14.2% to 10.9% over the past 7 days. Consider revising the discount offer or send timing.',
    actionLabel: 'View Flow',
    actionRoute: '/flows/flow-cart-recovery',
  },
  {
    id: 'ai-2',
    severity: 'success',
    title: 'Welcome Series performing above benchmark',
    description:
      'Your Welcome Series open rate is 74.1%, which is 18% above industry average. Great job!',
  },
  {
    id: 'ai-3',
    severity: 'info',
    title: 'Untapped audience: Service renewal contacts',
    description:
      '1,240 contacts with upcoming service renewals have no active engagement flow targeting them.',
    actionLabel: 'Create Flow',
    actionRoute: '/flows',
  },
  {
    id: 'ai-4',
    severity: 'info',
    title: 'A/B test opportunity detected in Lead Nurture',
    description:
      'The Lead Nurture flow has enough volume to run a statistically significant A/B test on subject lines.',
    actionLabel: 'View Flow',
    actionRoute: '/flows/flow-lead-nurture',
  },
];
