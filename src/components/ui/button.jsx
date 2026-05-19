import { cn } from '../../lib/utils';

export function Button({ className, variant = 'default', size = 'default', asChild = false, ...props }) {
  const Comp = asChild ? 'span' : 'button';
  const base = 'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition focus:outline-none focus:ring-4 focus:ring-navy-500/15 disabled:cursor-not-allowed disabled:opacity-50';
  const variants = {
    default: 'bg-navy-600 text-white hover:bg-navy-700 shadow-soft',
    secondary: 'bg-slate-100 text-slate-900 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700',
    outline: 'border border-slate-200 bg-white text-slate-900 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800',
    ghost: 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800',
    destructive: 'bg-rose-600 text-white hover:bg-rose-700'
  };
  const sizes = {
    default: 'h-11 px-4 text-sm',
    sm: 'h-9 px-3 text-sm',
    lg: 'h-12 px-6 text-base',
    icon: 'h-10 w-10'
  };

  return <Comp className={cn(base, variants[variant], sizes[size], className)} {...props} />;
}
