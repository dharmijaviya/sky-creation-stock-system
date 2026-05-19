import { useEffect, useMemo, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { stockApi } from '../services/api';
import { SectionHeader } from '../components/app/section-header';
import { DataTable } from '../components/app/data-table';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Dialog } from '../components/ui/dialog';
import { ConfirmDialog } from '../components/ui/confirm-dialog';
import { Badge } from '../components/ui/badge';
import { useToast } from '../components/ui/toast';

const emptyForm = { id: null, partyName: '', gstNumber: '', phoneNumber: '', address: '', notes: '' };

function mapRowToForm(row) {
  return {
    id: row.id,
    partyName: row.party_name || '',
    gstNumber: row.gst_number || '',
    phoneNumber: row.phone_number || '',
    address: row.address || '',
    notes: row.notes || '',
  };
}

export function PartiesPage() {
  const { toast } = useToast();
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      setRows(await stockApi.listParties());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const submit = async (event) => {
    event.preventDefault();
    if (!form.partyName.trim()) return toast('Party name is required.', 'error');
    await (form.id ? stockApi.updateParty(form) : stockApi.createParty(form));
    toast(form.id ? 'Party updated.' : 'Party created.');
    setForm(emptyForm);
    setDialogOpen(false);
    load();
  };

  const columns = useMemo(() => [
    { key: 'party_name', header: 'Party Name' },
    { key: 'party_code', header: 'Party Code', render: (row) => <Badge>{row.party_code}</Badge> },
    { key: 'short_code', header: 'Short Code' },
    { key: 'gst_number', header: 'GST' },
    { key: 'phone_number', header: 'Phone' },
    {
      key: 'actions', header: 'Actions', render: (row) => (
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => { setForm(mapRowToForm(row)); setDialogOpen(true); }}><Pencil className="h-4 w-4" />Edit</Button>
          <Button size="sm" variant="destructive" onClick={() => { setPendingDelete(row); setConfirmOpen(true); }}><Trash2 className="h-4 w-4" />Delete</Button>
        </div>
      )
    }
  ], []);

  return (
    <div className="space-y-6">
      <SectionHeader title="Party Management" description="Create and maintain textile parties with automatic code generation." actions={<Button onClick={() => { setForm(emptyForm); setDialogOpen(true); }}><Plus className="h-4 w-4" />Add Party</Button>} />

      <Card>
        <CardHeader><CardTitle>Party records</CardTitle></CardHeader>
        <CardContent>
          <DataTable columns={columns} rows={rows} empty={<div className="py-12 text-center text-sm text-slate-500">No parties found.</div>} />
        </CardContent>
      </Card>

      <Dialog
        open={dialogOpen}
        title={form.id ? 'Edit party' : 'Add party'}
        description="Company names must be unique. The short code and party code are generated automatically."
        onClose={() => setDialogOpen(false)}
        footer={<>
          <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button onClick={submit}>{form.id ? 'Update' : 'Save'}</Button>
        </>}
      >
        <form className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2"><label className="mb-2 block text-sm font-medium">Party Name</label><Input value={form.partyName} onChange={(e) => setForm({ ...form, partyName: e.target.value })} /></div>
          <div><label className="mb-2 block text-sm font-medium">GST Number</label><Input value={form.gstNumber} onChange={(e) => setForm({ ...form, gstNumber: e.target.value })} /></div>
          <div><label className="mb-2 block text-sm font-medium">Phone Number</label><Input value={form.phoneNumber} onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })} /></div>
          <div className="md:col-span-2"><label className="mb-2 block text-sm font-medium">Address</label><Textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
          <div className="md:col-span-2"><label className="mb-2 block text-sm font-medium">Notes</label><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete party?"
        description={`Remove ${pendingDelete?.party_name || 'this party'} from the party master.`}
        confirmLabel="Delete"
        tone="destructive"
        onCancel={() => { setConfirmOpen(false); setPendingDelete(null); }}
        onConfirm={async () => {
          await stockApi.deleteParty({ id: pendingDelete.id });
          toast('Party deleted.');
          setConfirmOpen(false);
          setPendingDelete(null);
          load();
        }}
      />
    </div>
  );
}
