import { useEffect, useState } from 'react';
import { stockApi } from '../services/api';
import { SectionHeader } from '../components/app/section-header';
import { Card, CardContent } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Select } from '../components/ui/select';
import { useToast } from '../components/ui/toast';

export function SettingsPage() {
  const { toast } = useToast();
  const [form, setForm] = useState({ app_name: '', company_name: '', theme_mode: 'light', auto_backup_enabled: true, auto_backup_folder: '' });

  useEffect(() => {
    (async () => {
      const settings = await stockApi.getSettings();
      setForm({
        app_name: settings.app_name,
        company_name: settings.company_name,
        theme_mode: settings.theme_mode,
        auto_backup_enabled: Boolean(settings.auto_backup_enabled),
        auto_backup_folder: settings.auto_backup_folder || '',
      });
    })();
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    await stockApi.updateSettings({
      appName: form.app_name,
      companyName: form.company_name,
      themeMode: form.theme_mode,
      autoBackupEnabled: form.auto_backup_enabled,
      autoBackupFolder: form.auto_backup_folder,
    });
    toast('Settings saved.');
  };

  return (
    <div className="space-y-6">
      <SectionHeader title="Settings" description="Basic application preferences and backup configuration." />
      <Card>
        <CardContent>
          <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
            <div><label className="mb-2 block text-sm font-medium">App Name</label><Input value={form.app_name} onChange={(e) => setForm({ ...form, app_name: e.target.value })} /></div>
            <div><label className="mb-2 block text-sm font-medium">Company Name</label><Input value={form.company_name} onChange={(e) => setForm({ ...form, company_name: e.target.value })} /></div>
            <div><label className="mb-2 block text-sm font-medium">Theme Mode</label><Select value={form.theme_mode} onChange={(e) => setForm({ ...form, theme_mode: e.target.value })}><option value="light">Light</option><option value="dark">Dark</option></Select></div>
            <div><label className="mb-2 block text-sm font-medium">Backup Folder</label><Input value={form.auto_backup_folder} onChange={(e) => setForm({ ...form, auto_backup_folder: e.target.value })} placeholder="Optional folder path" /></div>
            <div className="md:col-span-2 flex items-center gap-3"><input type="checkbox" checked={form.auto_backup_enabled} onChange={(e) => setForm({ ...form, auto_backup_enabled: e.target.checked })} /> <span className="text-sm">Enable automatic backup tracking</span></div>
            <div className="md:col-span-2"><Button type="submit">Save Settings</Button></div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
