import { useEffect, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Users, TriangleAlert, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { stockApi } from '../services/api';
import { formatCurrency, formatDate } from '../lib/utils';
import { SectionHeader } from '../components/app/section-header';
import { MetricCard } from '../components/app/metric-card';
import { DataTable } from '../components/app/data-table';
import { Button } from '../components/ui/button';
import { EmptyState } from '../components/ui/empty-state';
import { LoadingState } from '../components/ui/loading-state';
import { Badge } from '../components/ui/badge';

export function DashboardPage() {
  const [data, setData] = useState({
    partyCount: 0,
    totalIncoming: 0,
    totalOutgoing: 0,
    negativeBalances: 0,
    totalBalance: 0,
    recentEntries: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError('');
      try {
        setData(await stockApi.getDashboard());
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load dashboard.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <LoadingState label="Loading dashboard..." />;

  if (error) {
    return (
      <div className="space-y-6">
        <SectionHeader
          title="Dashboard"
          description="Overview of TP movement, parties, and recent activity."
        />
        <EmptyState
          title="Dashboard unavailable"
          description={error}
        />
      </div>
    );
  }

  const columns = [
    { key: 'kind', header: 'Type', render: (row) => <Badge variant={row.kind === 'IN' ? 'default' : 'secondary'}>{row.kind === 'IN' ? 'Incoming' : 'Outgoing'}</Badge> },
    { key: 'party_name', header: 'Party' },
    { key: 'pon', header: 'PON' },
    { key: 'item_number', header: 'Item No.' },
    { key: 'amount', header: 'TP', render: (row) => formatCurrency(row.amount) },
    { key: 'entry_date', header: 'Date', render: (row) => formatDate(row.entry_date) },
  ];

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Dashboard"
        description="Overview of TP movement, parties, and recent activity."
        actions={[
          <Button key="incoming" asChild><Link to="/incoming"><Plus className="h-4 w-4" />Incoming TP</Link></Button>,
          <Button key="party" asChild variant="outline"><Link to="/parties"><Users className="h-4 w-4" />Add Party</Link></Button>,
        ]}
      />

      <div className="grid gap-4 xl:grid-cols-4">
        <MetricCard label="Total TP" value={formatCurrency(data.totalBalance)} helper="Incoming minus outgoing" icon={ArrowUpRight} />
        <MetricCard label="Incoming TP" value={formatCurrency(data.totalIncoming)} helper="All stock received" icon={ArrowDownLeft} accent="bg-emerald-600" />
        <MetricCard label="Negative balances" value={data.negativeBalances} helper="Allowable business condition" icon={TriangleAlert} accent="bg-rose-600" />
        <MetricCard label="Total parties" value={data.partyCount} helper="Party master records" icon={Users} accent="bg-slate-700" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div>
          <h3 className="mb-4 text-lg font-semibold">Recent entries</h3>
          <DataTable columns={columns} rows={data.recentEntries} empty={<EmptyState title="No activity yet" description="Incoming and outgoing records will appear here." />} />
        </div>

        <div className="space-y-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-lg font-semibold">Quick actions</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Common textile workflows for fast daily entry.</p>
            <div className="mt-5 grid gap-3">
              {[
                { label: 'Add Party', to: '/parties' },
                { label: 'Receive TP', to: '/incoming' },
                { label: 'Send TP', to: '/outgoing' },
                { label: 'Run report', to: '/reports' },
                { label: 'Take backup', to: '/backups' },
              ].map(({ label, to }) => (
                <Button key={label} variant="outline" className="justify-start" asChild>
                  <Link to={to}>{label}</Link>
                </Button>
              ))}
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}
