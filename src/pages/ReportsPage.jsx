import { useState } from 'react';
import { Download } from 'lucide-react';
import { stockApi } from '../services/api';
import { SectionHeader } from '../components/app/section-header';
import { DataTable } from '../components/app/data-table';
import { Card, CardContent } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { formatCurrency } from '../lib/utils';
import { exportExcel, exportPdf } from '../exports/report-exporters';

export function ReportsPage() {
  const [filters, setFilters] = useState({ fromDate: '', toDate: '' });
  const [rows, setRows] = useState([]);

  const run = async () => {
    setRows(await stockApi.getReportsSummary(filters));
  };

  const columns = [
    { key: 'party_name', header: 'Party' },
    { key: 'incoming_tp', header: 'Incoming TP', render: (row) => formatCurrency(row.incoming_tp), renderText: (row) => formatCurrency(row.incoming_tp) },
    { key: 'outgoing_tp', header: 'Outgoing TP', render: (row) => formatCurrency(row.outgoing_tp), renderText: (row) => formatCurrency(row.outgoing_tp) },
    { key: 'balance_tp', header: 'Balance TP', render: (row) => formatCurrency(row.balance_tp), renderText: (row) => formatCurrency(row.balance_tp) },
  ];

  return (
    <div className="space-y-6">
      <SectionHeader title="Reports" description="Date-filtered party-wise summaries and export-ready grids." actions={[
        <Button key="excel" onClick={() => exportExcel(rows)}><Download className="h-4 w-4" />Export Excel</Button>,
        <Button key="pdf" variant="outline" onClick={() => exportPdf(rows, columns)}>Export PDF</Button>
      ]} />
      <Card>
        <CardContent className="grid gap-4 md:grid-cols-[1fr_1fr_auto]">
          <div>
            <label className="mb-2 block text-sm font-medium">From</label>
            <Input type="date" value={filters.fromDate} onChange={(e) => setFilters({ ...filters, fromDate: e.target.value })} />
            <div className="mt-1 text-xs text-slate-500">Format: dd/mm/yyyy</div>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium">To</label>
            <Input type="date" value={filters.toDate} onChange={(e) => setFilters({ ...filters, toDate: e.target.value })} />
            <div className="mt-1 text-xs text-slate-500">Format: dd/mm/yyyy</div>
          </div>
          <div className="flex items-end">
            <Button onClick={run}>Run Report</Button>
          </div>
        </CardContent>
      </Card>
      <DataTable columns={columns} rows={rows} empty={<div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">Run a report to see party-wise totals.</div>} />
    </div>
  );
}
