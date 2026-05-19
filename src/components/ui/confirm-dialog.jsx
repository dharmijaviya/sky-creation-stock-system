import { Button } from './button';
import { Dialog } from './dialog';

export function ConfirmDialog({ open, title, description, confirmLabel = 'Confirm', cancelLabel = 'Cancel', onConfirm, onCancel, tone = 'default' }) {
  return (
    <Dialog
      open={open}
      title={title}
      description={description}
      onClose={onCancel}
      footer={<>
        <Button variant="outline" onClick={onCancel}>{cancelLabel}</Button>
        <Button variant={tone === 'destructive' ? 'destructive' : 'default'} onClick={onConfirm}>{confirmLabel}</Button>
      </>}
    >
      <div className="text-sm text-slate-500 dark:text-slate-400">This action cannot be undone.</div>
    </Dialog>
  );
}
