import { cn } from '../../lib/utils';

export function Table({ className, ...props }) {
  return <table className={cn('w-full border-collapse text-left text-sm', className)} {...props} />;
}

export function TableHead({ className, ...props }) {
  return <thead className={cn('sticky top-0 z-10 bg-slate-50/95 backdrop-blur dark:bg-slate-950/95', className)} {...props} />;
}

export function TableBody({ className, ...props }) {
  return <tbody className={cn('divide-y divide-slate-200 dark:divide-slate-800', className)} {...props} />;
}

export function TableRow({ className, ...props }) {
  return <tr className={cn('transition hover:bg-slate-50 dark:hover:bg-slate-900/70', className)} {...props} />;
}

export function TableCell({ className, ...props }) {
  return <td className={cn('px-4 py-3 align-top', className)} {...props} />;
}

export function TableHeader({ className, ...props }) {
  return <th className={cn('px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400', className)} {...props} />;
}
