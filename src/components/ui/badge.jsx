import { cn } from '../../lib/utils';

export function Badge({ className, variant = 'default', ...props }) {
  const variants = {
    default: 'bg-navy-50 text-navy-700 dark:bg-navy-950 dark:text-navy-200',
    secondary: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
    destructive: 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-200',
  };
  return <span className={cn('inline-flex items-center rounded-full px-3 py-1 text-xs font-medium', variants[variant], className)} {...props} />;
}
