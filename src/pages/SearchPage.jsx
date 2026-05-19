import { useState } from 'react';
import { Search } from 'lucide-react';
import { stockApi } from '../services/api';
import { SectionHeader } from '../components/app/section-header';
import { DataTable } from '../components/app/data-table';
import { Card, CardContent } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';

export function SearchPage() {
  const [term, setTerm] = useState('');
  const [rows, setRows] = useState([]);

  const submit = async (event) => {
    event.preventDefault();
    setRows(await stockApi.searchStock({ term }));
  };

  const columns = [
    { key: 'type', header: 'Type', render: (row) => <Badge variant={row.type === 'incoming' ? 'default' : 'secondary'}>{row.type}</Badge> },
    { key: 'party_name', header: 'Party' },
    { key: 'pon', header: 'PON' },
    { key: 'item_number', header: 'Item No.' },
    { key: 'fabric', header: 'Fabric' },
    { key: 'challan_number', header: 'Challan' },
    { key: 'amount', header: 'TP' },
  ];

  return (
    <div className="space-y-6">
      <SectionHeader title="Search System" description="Search by item number, party name, PON, fabric, or challan number." />
      <Card>
        <CardContent>
          <form onSubmit={submit} className="flex gap-3">
            <Input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Search textile records..." />
            <Button type="submit"><Search className="h-4 w-4" />Search</Button>
          </form>
        </CardContent>
      </Card>
      <DataTable columns={columns} rows={rows} empty={<div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">No search results.</div>} />
    </div>
  );
}
