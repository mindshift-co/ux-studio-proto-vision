import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  Input,
  Icon,
  Select,
  Option,
  ObjectStatus,
} from '@ui5/webcomponents-react';
import { useAppStore } from '@/store/appStore';
import type { LineOfBusiness, FlowStatus } from '@/types/flow';
import './EngagementFlows.css';

const statusMap: Record<string, 'Positive' | 'Critical' | 'None' | 'Information'> = {
  active: 'Positive',
  paused: 'Critical',
  draft: 'None',
  completed: 'Information',
  archived: 'None',
};

export default function EngagementFlows() {
  const navigate = useNavigate();
  const { flows } = useAppStore();
  const [search, setSearch] = useState('');
  const [lobFilter, setLobFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  const filtered = flows.filter((f) => {
    const matchesSearch = f.name.toLowerCase().includes(search.toLowerCase());
    const matchesLob = lobFilter === 'All' || f.lob === lobFilter;
    const matchesStatus = statusFilter === 'All' || f.status === statusFilter;
    return matchesSearch && matchesLob && matchesStatus;
  });

  return (
    <div className="flowsPage">
      <h2>Engagement Flows</h2>

      <div className="flowsToolbar">
        <Input
          placeholder="Search flows..."
          icon={<Icon name="search" />}
          value={search}
          onInput={(e: any) => setSearch(e.target.value)}
        />
        <Select onChange={(e: any) => setLobFilter(e.detail.selectedOption.textContent!)}>
          <Option>All</Option>
          <Option>Sales</Option>
          <Option>Service</Option>
          <Option>Commerce</Option>
          <Option>Marketing</Option>
        </Select>
        <Select onChange={(e: any) => setStatusFilter(e.detail.selectedOption.textContent!)}>
          <Option>All</Option>
          <Option>draft</Option>
          <Option>active</Option>
          <Option>paused</Option>
          <Option>completed</Option>
        </Select>
        <Button
          design="Emphasized"
          icon="add"
          onClick={() => navigate('/flows/flow-order-confirmation')}
        >
          Create New
        </Button>
      </div>

      <table className="flowsTable">
        <thead>
          <tr>
            <th>Flow Name</th>
            <th>Line of Business</th>
            <th>Status</th>
            <th>Last Modified</th>
            <th>Messages Sent</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((flow) => (
            <tr key={flow.id} onClick={() => navigate(`/flows/${flow.id}`)}>
              <td className="flowNameCell">{flow.name}</td>
              <td>{flow.lob}</td>
              <td>
                <ObjectStatus
                  state={statusMap[flow.status] || 'None'}
                  showDefaultIcon
                >
                  {flow.status.charAt(0).toUpperCase() + flow.status.slice(1)}
                </ObjectStatus>
              </td>
              <td>{flow.lastModified}</td>
              <td>{flow.messagesSent.toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
