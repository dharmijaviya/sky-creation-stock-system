import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { stockApi } from '../services/api';
import { SectionHeader } from '../components/app/section-header';
import { DataTable } from '../components/app/data-table';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Select } from '../components/ui/select';
import { Badge } from '../components/ui/badge';
import { formatCurrency, formatDate } from '../lib/utils';
import { useToast } from '../components/ui/toast';

const emptyForm = { entryDate: new Date().toISOString().slice(0, 10), partyId: '', pon: '', itemNumber: '', fabricQuality: '', color: '', meter: '', tp: '', remarks: '' };

export function IncomingPage() {
  const { toast } = useToast();
  const [rows, setRows] = useState([]);
  const [parties, setParties] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({ pon: '', itemNumber: '' });

  const load = async () => {
    const [incoming, partyRows] = await Promise.all([stockApi.listIncoming(), stockApi.listParties()]);
    setRows(incoming);
    setParties(partyRows);
    if (!form.partyId && partyRows[0]) setForm((current) => ({ ...current, partyId: partyRows[0].id }));
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    (async () => {
      if (form.partyId) {
        try {
          const next = await stockApi.nextPon(form.partyId);
          setForm((cur) => ({ ...cur, pon: next }));
          setErrors((e) => ({ ...e, pon: '' }));
        } catch (err) {
          // ignore
        }
      }
    })();
  }, [form.partyId]);

  const submit = async (event) => {
    event.preventDefault();
    try {
      // client-side validation
      const errs = { pon: '', itemNumber: '' };
      if (!form.itemNumber || String(form.itemNumber).trim() === '') errs.itemNumber = 'Item number is required.';
      if (!form.pon || String(form.pon).trim() === '') errs.pon = 'PON is required.';
      setErrors(errs);
      if (errs.pon || errs.itemNumber) return;

      await stockApi.createIncoming(form);
      toast('Incoming TP saved.');
      setForm({ ...emptyForm, partyId: parties[0]?.id || '' });
      load();
    } catch (err) {
      const msg = err?.message || String(err);
      if (msg.includes('Item number')) setErrors((e) => ({ ...e, itemNumber: msg }));
      if (msg.includes('PON')) setErrors((e) => ({ ...e, pon: msg }));
      toast(msg);
    }
  };

  const columns = [
    { key: 'entry_date', header: 'Date', render: (row) => formatDate(row.entry_date) },
    { key: 'party_name', header: 'Party', render: (row) => <Badge>{row.party_name}</Badge> },
    { key: 'pon', header: 'PON' },
    { key: 'item_number', header: 'Item No.' },
    { key: 'fabric_quality', header: 'Fabric' },
    { key: 'tp', header: 'TP', render: (row) => formatCurrency(row.tp) },
  ];

  return (
    <div className="space-y-6">
      <SectionHeader title="Incoming TP" description="Receive stock from parties with unique item number validation." actions={<Button><Plus className="h-4 w-4" />Save Entry</Button>} />
      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <Card>
          <CardHeader><CardTitle>New incoming record</CardTitle></CardHeader>
          <CardContent>
            <form className="grid gap-4" onSubmit={submit}>
              <div><label className="mb-2 block text-sm font-medium">Date</label><Input type="date" value={form.entryDate} onChange={(e) => setForm({ ...form, entryDate: e.target.value })} /></div>
              <div><label className="mb-2 block text-sm font-medium">Party</label><Select value={form.partyId} onChange={(e) => setForm({ ...form, partyId: e.target.value })}>{parties.map((party) => <option key={party.id} value={party.id}>{party.party_name}</option>)}</Select></div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium">PON</label>
                  <Input readOnly value={form.pon} onChange={(e) => setForm({ ...form, pon: e.target.value })} />
                  {errors.pon ? <div className="mt-1 text-sm text-rose-600">{errors.pon}</div> : <div className="mt-1 text-sm text-slate-500">Auto-generated PON. You can edit this in settings.</div>}
                </div>
                <div><label className="mb-2 block text-sm font-medium">Item Number</label><Input value={form.itemNumber} onChange={(e) => setForm({ ...form, itemNumber: e.target.value })} /></div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div><label className="mb-2 block text-sm font-medium">Fabric Quality</label><Input value={form.fabricQuality} onChange={(e) => setForm({ ...form, fabricQuality: e.target.value })} /></div>
                <div><label className="mb-2 block text-sm font-medium">Color</label><Input value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} /></div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div><label className="mb-2 block text-sm font-medium">Meter</label><Input type="number" step="0.01" value={form.meter} onChange={(e) => setForm({ ...form, meter: e.target.value })} /></div>
                <div><label className="mb-2 block text-sm font-medium">TP</label><Input type="number" step="0.01" value={form.tp} onChange={(e) => setForm({ ...form, tp: e.target.value })} /></div>
              </div>
              <div><label className="mb-2 block text-sm font-medium">Remarks</label><Textarea value={form.remarks} onChange={(e) => setForm({ ...form, remarks: e.target.value })} /></div>
              {errors.itemNumber ? <div className="text-sm text-rose-600">{errors.itemNumber}</div> : null}
              <Button type="submit">Save Incoming TP</Button>
            </form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Incoming list</CardTitle></CardHeader>
          <CardContent>
            <DataTable columns={columns} rows={rows} empty={<div className="py-12 text-center text-sm text-slate-500">No incoming records yet.</div>} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
