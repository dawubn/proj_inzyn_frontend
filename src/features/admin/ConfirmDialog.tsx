import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

type Props = {
  open: boolean;
  title: string;
  description: React.ReactNode;
  confirmLabel: string;
  busy?: boolean;
  danger?: boolean;
  error?: string | null;
  onConfirm: () => void;
  onClose: () => void;
};

/** Asks before an admin action; stays open with the error when the action fails. */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  busy,
  danger,
  error,
  onConfirm,
  onClose,
}: Props) {
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!next && !busy) onClose();
      }}
    >
      <AlertDialogContent className="rounded-lg">
        <div>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="text-sm text-gray-600">{description}</div>
          </AlertDialogDescription>
        </div>
        {error && (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        )}
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <AlertDialogCancel
            disabled={busy}
            className="h-10 cursor-pointer rounded-lg border border-gray-300 bg-white px-4 text-sm font-medium text-gray-900 hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </AlertDialogCancel>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className={`h-10 cursor-pointer rounded-lg px-4 text-sm font-medium text-white disabled:opacity-50 ${
              danger ? 'bg-[#a33636] hover:bg-[#8c2d2d]' : 'bg-[#171717] hover:bg-[#2A2A2A]'
            }`}
          >
            {busy ? 'Saving…' : confirmLabel}
          </button>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
