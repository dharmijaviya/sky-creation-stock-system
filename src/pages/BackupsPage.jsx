import { useEffect, useState } from 'react';
import { Archive, FolderOpen, RotateCcw } from 'lucide-react';
import { stockApi } from '../services/api';
import { SectionHeader } from '../components/app/section-header';
import { DataTable } from '../components/app/data-table';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { formatDate } from '../lib/utils';
import { useToast } from '../components/ui/toast';

export function BackupsPage() {
  const { toast } = useToast();
  const [rows, setRows] = useState([]);

  const load = async () => setRows(await stockApi.listBackups());

  useEffect(() => { load(); }, []);

  const columns = [
    { key: 'file_name', header: 'File Name' },
    { key: 'file_path', header: 'Path' },
    { key: 'created_at', header: 'Created', render: (row) => formatDate(row.created_at) },
    { key: 'notes', header: 'Notes' },
  ];

  return (
    <div className="space-y-6">
        <SectionHeader title="Backup System" description="Create, restore, and manage SQLite backups inside the userData folder." actions={[
        <Button key="create" onClick={async () => { await stockApi.createBackup(); toast('Backup created.'); load(); }}><Archive className="h-4 w-4" />Create Backup</Button>,
        <Button key="folder" variant="outline" onClick={() => stockApi.openBackupFolder()}><FolderOpen className="h-4 w-4" />Open Folder</Button>
      ]} />

      <Card>
        <CardContent className="space-y-4">
          <p className="text-sm text-slate-500 dark:text-slate-400">Use restore only when you want to replace the current database with a chosen backup file.</p>
          <Button variant="outline" onClick={async () => {
            const filePath = await stockApi.pickBackupFile();
            if (filePath) {
              await stockApi.restoreBackup({ filePath });
              toast('Backup restored. Restart the app if needed.');
            }
          }}><RotateCcw className="h-4 w-4" />Restore from file</Button>
        </CardContent>
      </Card>

      <DataTable columns={columns} rows={rows} empty={<div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">No backups recorded yet.</div>} />
    </div>
  );
}
