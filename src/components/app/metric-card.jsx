import { Card, CardContent } from '../ui/card';

export function MetricCard({ label, value, helper, icon: Icon, accent = 'bg-navy-600' }) {
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <div className="flex items-start justify-between gap-4 p-5">
          <div>
            <div className="text-sm text-slate-500 dark:text-slate-400">{label}</div>
            <div className="mt-2 text-3xl font-semibold tracking-tight">{value}</div>
            {helper ? <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">{helper}</div> : null}</div>
          <div className={`flex h-12 w-12 items-center justify-center rounded-2xl text-white ${accent}`}>{Icon ? <Icon className="h-5 w-5" /> : null}</div>
        </div>
      </CardContent>
    </Card>
  );
}
