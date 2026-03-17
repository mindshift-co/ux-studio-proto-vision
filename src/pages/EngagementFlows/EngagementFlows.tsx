import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  Input,
  Icon,
  Select,
  Option,
  ObjectStatus,
  Table,
  TableHeaderRow,
  TableHeaderCell,
  TableRow,
  TableCell,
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

      <Table
        noDataText="No engagement flows found"
        onRowClick={(e) => {
          const rowKey = e.detail.row.rowKey;
          if (rowKey) navigate(`/flows/${rowKey}`);
        }}
        headerRow={
          <TableHeaderRow>
            <TableHeaderCell>Flow Name</TableHeaderCell>
            <TableHeaderCell>Line of Business</TableHeaderCell>
            <TableHeaderCell>Status</TableHeaderCell>
            <TableHeaderCell>Last Modified</TableHeaderCell>
            <TableHeaderCell horizontalAlign="End">Messages Sent</TableHeaderCell>
          </TableHeaderRow>
        }
      >
        {filtered.map((flow) => (
          <TableRow key={flow.id} rowKey={flow.id} interactive>
            <TableCell>
              <span className="flowNameCell">{flow.name}</span>
            </TableCell>
            <TableCell>{flow.lob}</TableCell>
            <TableCell>
              <ObjectStatus
                state={statusMap[flow.status] || 'None'}
                showDefaultIcon
              >
                {flow.status.charAt(0).toUpperCase() + flow.status.slice(1)}
              </ObjectStatus>
            </TableCell>
            <TableCell>{flow.lastModified}</TableCell>
            <TableCell horizontalAlign="End">
              {flow.messagesSent.toLocaleString()}
            </TableCell>
          </TableRow>
        ))}
      </Table>
    </div>
  );
}
