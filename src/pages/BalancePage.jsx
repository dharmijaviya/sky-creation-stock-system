import { useEffect, useState } from 'react';
import { stockApi } from '../services/api';
import { SectionHeader } from '../components/app/section-header';
import { DataTable } from '../components/app/data-table';
import { Card, CardContent } from '../components/ui/card';
import { Select } from '../components/ui/select';
import { formatCurrency } from '../lib/utils';
import { Badge } from '../components/ui/badge';

export function BalancePage() {
  const [parties, setParties] = useState([]);
  const [rows, setRows] = useState([]);
  const [filters, setFilters] = useState({ partyId: '', fromDate: '', toDate: '' });

  const load = async (nextFilters = filters) => {
    const [partyRows, balanceRows] = await Promise.all([stockApi.listParties(), stockApi.getBalance(nextFilters)]);
    setParties(partyRows);
    setRows(balanceRows);
  };

  useEffect(() => { load(); }, []);

  const columns = [
    { key: 'party_code', header: 'Code', render: (row) => <Badge>{row.party_code}</Badge> },
    { key: 'party_name', header: 'Party' },
    { key: 'incoming_tp', header: 'Incoming TP', render: (row) => formatCurrency(row.incoming_tp) },
    { key: 'outgoing_tp', header: 'Sent TP', render: (row) => formatCurrency(row.outgoing_tp) },
    { key: 'balance_tp', header: 'Balance TP', render: (row) => <span className={Number(row.balance_tp) < 0 ? 'font-semibold text-rose-600' : 'font-semibold text-emerald-600'}>{formatCurrency(row.balance_tp)}</span> },
  ];

  return (
    <div className="space-y-6">
      <SectionHeader title="Balance Module" description="Track incoming minus outgoing TP by party. Negative balance is allowed and shown in red." />
      <Card>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <div><label className="mb-2 block text-sm font-medium">Party</label><Select value={filters.partyId} onChange={(e) => { const next = { ...filters, partyId: e.target.value }; setFilters(next); load(next); }}><option value="">All parties</option>{parties.map((party) => <option key={party.id} value={party.id}>{party.party_name}</option>)}</Select></div>
          <div><label className="mb-2 block text-sm font-medium">From</label><input type="date" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-800 dark:bg-slate-900" value={filters.fromDate} onChange={(e) => { const next = { ...filters, fromDate: e.target.value }; setFilters(next); load(next); }} /></div>
          <div><label className="mb-2 block text-sm font-medium">To</label><input type="date" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-800 dark:bg-slate-900" value={filters.toDate} onChange={(e) => { const next = { ...filters, toDate: e.target.value }; setFilters(next); load(next); }} /></div>
        </CardContent>
      </Card>
      <DataTable columns={columns} rows={rows} empty={<div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">No balance data found.</div>} />
    </div>
  );
}
