import { useNavigate } from 'react-router-dom';
import { Card, CardHeader, Icon, Button } from '@ui5/webcomponents-react';
import { aiSuggestions } from '@/mock/dashboardAiSuggestions';

const severityColor: Record<string, string> = {
  warning: '#e76500',
  success: '#256f3a',
  info: '#5d36ff',
};

const severityIcon: Record<string, string> = {
  warning: 'alert',
  success: 'sys-enter-2',
  info: 'hint',
};

export default function AiInsights() {
  const navigate = useNavigate();

  return (
    <Card
      header={
        <CardHeader
          titleText="Joule Insights"
          avatar={<Icon name="da" />}
        />
      }
    >
      <div className="aiInsightsList">
        {aiSuggestions.map((s) => (
          <div
            key={s.id}
            className="aiInsightItem"
            style={{ borderLeftColor: severityColor[s.severity] }}
          >
            <div
              className="aiInsightIcon"
              style={{ background: severityColor[s.severity] + '1a' }}
            >
              <Icon
                name={severityIcon[s.severity]}
                style={{ color: severityColor[s.severity], fontSize: '1rem' }}
              />
            </div>
            <div className="aiInsightBody">
              <div className="aiInsightTitle">{s.title}</div>
              <div className="aiInsightDesc">{s.description}</div>
              {s.actionLabel && s.actionRoute && (
                <Button
                  design="Transparent"
                  onClick={() => navigate(s.actionRoute!)}
                  style={{ marginTop: '0.25rem', padding: 0 }}
                >
                  {s.actionLabel}
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
