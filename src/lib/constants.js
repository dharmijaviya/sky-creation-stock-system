import { LayoutDashboard, Users, Upload, Send, Scale, Search, FileText, DatabaseBackup, Settings } from 'lucide-react';

export const NAV_ITEMS = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { label: 'Parties', path: '/parties', icon: Users },
  { label: 'Incoming TP', path: '/incoming', icon: Upload },
  { label: 'Send TP', path: '/outgoing', icon: Send },
  { label: 'Balance', path: '/balance', icon: Scale },
  { label: 'Search', path: '/search', icon: Search },
  { label: 'Reports', path: '/reports', icon: FileText },
  { label: 'Backups', path: '/backups', icon: DatabaseBackup },
  { label: 'Settings', path: '/settings', icon: Settings }
];

export const FIELD_CLASS = 'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-navy-500 focus:ring-4 focus:ring-navy-500/10 dark:border-slate-800 dark:bg-slate-900';
