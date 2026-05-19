import { useState } from 'react';
import { Shirt, ShieldCheck } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { useAuth } from '../context/auth-context';

export function LoginPage() {
  const { login } = useAuth();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(form);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_left,_rgba(41,95,240,0.14),_transparent_32%),linear-gradient(180deg,_#f8fbff,_#eef4ff)] p-4 dark:bg-[radial-gradient(circle_at_top_left,_rgba(41,95,240,0.18),_transparent_32%),linear-gradient(180deg,_#020617,_#081225)]">
      <div className="grid w-full max-w-6xl gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-[2rem] border border-white/60 bg-navy-950 p-8 text-white shadow-glow">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-500"><Shirt className="h-6 w-6" /></div>
          <h1 className="mt-8 max-w-xl text-4xl font-semibold tracking-tight">Textile Multi-Company ERP</h1>
          <p className="mt-4 max-w-lg text-sm leading-6 text-navy-100">
            Secure local desktop ERP for multiple textile companies. Sign in with your credentials and the app automatically opens your company database.
          </p>
        </div>

        <Card className="self-center">
          <CardContent className="p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-50 text-navy-700 dark:bg-navy-950 dark:text-navy-200"><ShieldCheck className="h-5 w-5" /></div>
              <div>
                <div className="text-sm text-slate-500 dark:text-slate-400">Admin Access</div>
                <h2 className="text-2xl font-semibold tracking-tight">Sign in</h2>
              </div>
            </div>

            <form onSubmit={submit} className="mt-8 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium">Username</label>
                <Input value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })} placeholder="Enter username" />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium">Password</label>
                <Input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="••••••••" />
              </div>
              {error ? <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-950 dark:text-rose-200">{error}</div> : null}
              <Button className="w-full" type="submit" disabled={loading}>{loading ? 'Signing in...' : 'Enter dashboard'}</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
