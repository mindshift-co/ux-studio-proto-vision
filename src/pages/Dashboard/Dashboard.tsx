import { useNavigate } from 'react-router-dom';
import {
  Card,
  CardHeader,
  Icon,
  Button,
  ObjectStatus,
} from '@ui5/webcomponents-react';
import { useAppStore } from '@/store/appStore';
import { dashboardAnalytics } from '@/mock/analytics';
import type { FlowTemplate, LineOfBusiness } from '@/types/flow';
import JouleHero from './components/JouleHero';
import KpiCard from './components/KpiCard';
import ActivityChart from './components/ActivityChart';
import AiInsights from './components/AiInsights';
import './Dashboard.css';

const lobClass: Record<LineOfBusiness, string> = {
  Sales: 'lobSales',
  Service: 'lobService',
  Commerce: 'lobCommerce',
  Marketing: 'lobMarketing',
};

const lobDotColor: Record<LineOfBusiness, string> = {
  Sales: '#0070f2',
  Service: '#e76500',
  Commerce: '#256f3a',
  Marketing: '#7800a3',
};

const statusMap: Record<string, 'Positive' | 'Critical' | 'None' | 'Information'> = {
  active: 'Positive',
  paused: 'Critical',
  draft: 'None',
  completed: 'Information',
};

const { trends, recentActivity } = dashboardAnalytics;

const sparkMessages = recentActivity.map((d) => d.messages);

export default function Dashboard() {
  const navigate = useNavigate();
  const { templates, flows } = useAppStore();

  const handleTemplateClick = (tpl: FlowTemplate) => {
    if (tpl.id === 'tpl-order-confirmation') {
      navigate('/flows/flow-order-confirmation');
    }
  };

  return (
    <div className="dashboard">
      {/* [1] Joule AI Hero */}
      <JouleHero />

      {/* [2] KPI Cards Row */}
      <div className="kpiRow">
        <KpiCard
          icon="email"
          label="Messages Sent"
          value={dashboardAnalytics.messagesSent.toLocaleString()}
          trend={trends.messagesSent}
          tintColor="#0070f2"
          sparkData={sparkMessages}
        />
        <KpiCard
          icon="letter"
          label="Open Rate"
          value={`${dashboardAnalytics.openRate}%`}
          trend={trends.openRate}
          tintColor="#256f3a"
        />
        <KpiCard
          icon="cursor-arrow"
          label="Click Rate"
          value={`${dashboardAnalytics.clickRate}%`}
          trend={trends.clickRate}
          tintColor="#e76500"
        />
        <KpiCard
          icon="target-group"
          label="Conversion Rate"
          value={`${dashboardAnalytics.conversionRate}%`}
          trend={trends.conversionRate}
          tintColor="#a100c2"
        />
        <KpiCard
          icon="workflow-tasks"
          label="Total Flows"
          value={String(dashboardAnalytics.totalFlows)}
          trend={trends.totalFlows}
          tintColor="#0057a3"
        />
        <KpiCard
          icon="activate"
          label="Active Flows"
          value={String(dashboardAnalytics.activeFlows)}
          trend={trends.activeFlows}
          tintColor="#046c7a"
        />
      </div>

      {/* [3] Quick Actions */}
      <div className="quickActions">
        <Button icon="add" design="Emphasized" onClick={() => navigate('/flows')}>
          Create Flow
        </Button>
        <Button icon="documents" design="Default" onClick={() => navigate('/flows')}>
          Browse Templates
        </Button>
        <Button icon="palette" design="Default" onClick={() => navigate('/brand-center')}>
          Brand Center
        </Button>
        <Button icon="puzzle" design="Default" onClick={() => navigate('/asset-library')}>
          Asset Library
        </Button>
      </div>

      {/* [4-7] Two-Column Grid */}
      <div className="dashboardGrid">
        {/* Left Column */}
        <div className="dashboardCol">
          {/* [4] Joule Insights */}
          <AiInsights />

          {/* [5] Active Engagements (enhanced) */}
          <Card
            header={
              <CardHeader
                titleText="Active Engagements"
                action={
                  <Button design="Transparent" onClick={() => navigate('/flows')}>
                    View All
                  </Button>
                }
              />
            }
          >
            <div className="engagementList">
              {flows.slice(0, 5).map((flow) => {
                const audience = flow.estimatedAudience || 0;
                const progress = audience > 0 ? Math.min((flow.messagesSent / audience) * 100, 100) : 0;
                return (
                  <div
                    key={flow.id}
                    className="engagementRow"
                    onClick={() => navigate(`/flows/${flow.id}`)}
                  >
                    <span
                      className="engagementDot"
                      style={{ background: lobDotColor[flow.lob] }}
                    />
                    <div className="engagementInfo">
                      <div className="engagementNameRow">
                        <span className="engagementName">{flow.name}</span>
                        <span className={`lobBadge ${lobClass[flow.lob]}`}>{flow.lob}</span>
                      </div>
                      <div className="engagementStats">
                        <span>{flow.messagesSent.toLocaleString()} messages</span>
                        {audience > 0 && (
                          <span className="engagementAudience">
                            Audience: {audience.toLocaleString()}
                          </span>
                        )}
                      </div>
                      {audience > 0 && (
                        <div className="engagementProgressTrack">
                          <div
                            className="engagementProgressBar"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      )}
                    </div>
                    <ObjectStatus
                      state={statusMap[flow.status] || 'None'}
                      showDefaultIcon
                    >
                      {flow.status.charAt(0).toUpperCase() + flow.status.slice(1)}
                    </ObjectStatus>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Right Column */}
        <div className="dashboardCol">
          {/* [6] Activity Chart */}
          <Card
            header={
              <CardHeader
                titleText="Activity (Last 7 Days)"
                avatar={<Icon name="bar-chart" />}
              />
            }
          >
            <div style={{ padding: '0 1rem 1rem' }}>
              <ActivityChart data={recentActivity} />
            </div>
          </Card>

          {/* [7] Suggested Templates */}
          <Card
            header={
              <CardHeader
                titleText="Suggested Templates"
                subtitleText="Pre-built engagement flows"
                action={
                  <Button design="Transparent" onClick={() => navigate('/flows')}>
                    View All
                  </Button>
                }
              />
            }
          >
            <div className="templateList">
              {templates.map((tpl) => (
                <div
                  key={tpl.id}
                  className="templateRow"
                  onClick={() => handleTemplateClick(tpl)}
                >
                  <div
                    className="templateRowBorder"
                    style={{ background: lobDotColor[tpl.lob] }}
                  />
                  <Icon
                    name={tpl.icon}
                    style={{ fontSize: '1.25rem', color: lobDotColor[tpl.lob] }}
                  />
                  <div className="templateRowBody">
                    <div className="templateRowName">{tpl.name}</div>
                    <span className={`lobBadge ${lobClass[tpl.lob]}`}>{tpl.lob}</span>
                    <p className="templateRowDesc">{tpl.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
