import { forwardRef } from 'react';
import { cn } from '../../lib/utils';

export const Select = forwardRef(function Select({ className, children, ...props }, ref) {
  return <select ref={ref} className={cn('h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-navy-500 focus:ring-4 focus:ring-navy-500/10 dark:border-slate-800 dark:bg-slate-900', className)} {...props}>{children}</select>;
});
