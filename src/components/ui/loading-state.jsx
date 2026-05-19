export function LoadingState({ label = 'Loading...' }) {
  return <div className="flex h-40 items-center justify-center rounded-2xl border border-slate-200 bg-white text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-950">{label}</div>;
}
