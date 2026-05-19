import { useState } from 'react';
import { Shirt, Loader2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { useAuth } from '../context/auth-context';

export function LoginPage() {
  const { login } = useAuth();
  const [form, setForm] = useState({ username: '', password: '' });
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login({ ...form, remember });
    } catch (err) {
      setError(err.message || 'Sign in failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-800 p-6">
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">

        {/* LEFT - minimal branding */}
        <div className="hidden lg:flex lg:col-span-7 items-center justify-center">
          <div className="w-full h-full flex items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <div className="rounded-xl bg-white/6 p-4 shadow-md backdrop-blur-sm">
                <Shirt className="w-8 h-8 text-white/90" />
              </div>
              <h1 className="text-3xl font-semibold text-white tracking-tight">Textile ERP Platform</h1>
              <div className="text-sm text-white/60">Multi-Company Desktop ERP</div>
            </div>
          </div>
        </div>

        {/* RIGHT - login card */}
        <div className="lg:col-span-5 flex items-center justify-center">
          <Card className="w-full max-w-md bg-white/6 backdrop-blur-md border border-white/8 shadow-lg rounded-2xl">
            <CardContent className="p-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white text-indigo-700 shadow-sm">
                  <Shirt className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-sm text-slate-300">Admin Access</div>
                  <h2 className="text-2xl font-semibold text-white">Sign in</h2>
                </div>
              </div>

              <form onSubmit={submit} className="mt-2 space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-200">Username</label>
                  <Input
                    value={form.username}
                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                    placeholder="Username"
                    autoComplete="username"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-200">Password</label>
                  <Input
                    type="password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Password"
                    autoComplete="current-password"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <label className="inline-flex items-center gap-2 text-sm text-slate-200">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                    />
                    <span>Remember me</span>
                  </label>
                </div>

                {error ? (
                  <div className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
                ) : null}

                <div>
                  <Button type="submit" className="w-full flex items-center justify-center gap-3" disabled={loading}>
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                    <span>Enter Dashboard</span>
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
