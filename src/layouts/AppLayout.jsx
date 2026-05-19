import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ShieldCheck, LogOut, Menu } from 'lucide-react';
import { NAV_ITEMS } from '../lib/constants';
import { Button } from '../components/ui/button';
import { ThemeToggle } from '../components/ui/theme-toggle';
import { useAuth } from '../context/auth-context';

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <aside className="hidden w-72 flex-col border-r border-slate-200 bg-white/90 p-5 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/90 lg:flex">
        <div className="mb-8 flex items-center gap-3 rounded-2xl bg-navy-950 px-4 py-4 text-white shadow-glow">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-navy-500"><ShieldCheck className="h-5 w-5" /></div>
          <div>
            <div className="text-sm text-navy-200">{user?.companyName || 'Textile ERP'}</div>
            <div className="text-base font-semibold">Stock Management</div>
          </div>
        </div>

        <nav className="space-y-1">
          {NAV_ITEMS.map(({ label, path, icon: Icon }) => (
            <NavLink key={path} to={path} className={({ isActive }) => `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${isActive ? 'bg-navy-50 text-navy-700 dark:bg-navy-950 dark:text-navy-200' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900'}`}>
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs uppercase tracking-wider text-slate-500">Signed in</div>
          <div className="mt-1 text-sm font-semibold">{user?.username || 'Admin'}</div>
          <div className="mt-1 text-xs text-slate-500">{user?.companyName || 'Company'}</div>
          <Button className="mt-4 w-full" variant="outline" onClick={async () => { await logout(); navigate('/login'); }}>
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/80 px-4 py-4 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/80 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 lg:hidden">
              <Button variant="outline" size="icon"><Menu className="h-4 w-4" /></Button>
              <div>
                <div className="text-sm text-slate-500">Sky Creation</div>
                <div className="font-semibold">Stock Management</div>
              </div>
            </div>
            <div className="hidden lg:block">
              <div className="text-sm text-slate-500">Offline textile ERP</div>
              <div className="text-xl font-semibold tracking-tight">{user?.companyName || 'Company'} Stock Management System</div>
              <div className="text-xs text-slate-500">Logged in as {user?.username || 'admin'}</div>
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <Button variant="outline" onClick={() => navigate('/backups')}>Backup</Button>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
