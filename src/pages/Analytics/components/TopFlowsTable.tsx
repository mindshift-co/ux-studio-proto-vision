import { useNavigate } from 'react-router-dom';
import type { TopFlow } from '@/types/analytics';
import type { LineOfBusiness } from '@/types/flow';

interface Props {
  data: TopFlow[];
}

const lobClass: Record<LineOfBusiness, string> = {
  Sales: 'lobSales',
  Service: 'lobService',
  Commerce: 'lobCommerce',
  Marketing: 'lobMarketing',
};

function formatNum(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

export default function TopFlowsTable({ data }: Props) {
  const navigate = useNavigate();

  return (
    <table className="topFlowsTable">
      <thead>
        <tr>
          <th>#</th>
          <th>Flow Name</th>
          <th>LOB</th>
          <th>Sent</th>
          <th>Open Rate</th>
          <th>Conv. Rate</th>
          <th>Engagement Score</th>
        </tr>
      </thead>
      <tbody>
        {data.map((flow) => (
          <tr key={flow.id} onClick={() => navigate(`/flows/${flow.id}`)}>
            <td>
              <span className={`flowRank ${flow.rank <= 3 ? `flowRank${flow.rank}` : ''}`}>
                {flow.rank}
              </span>
            </td>
            <td className="flowName">{flow.name}</td>
            <td>
              <span className={`lobBadge ${lobClass[flow.lob]}`}>{flow.lob}</span>
            </td>
            <td>{formatNum(flow.sent)}</td>
            <td>{flow.openRate}%</td>
            <td>{flow.conversionRate}%</td>
            <td>
              <span className="flowScoreTrack">
                <span className="flowScoreBar" style={{ width: `${flow.engagementScore}%` }} />
              </span>
              {flow.engagementScore}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
