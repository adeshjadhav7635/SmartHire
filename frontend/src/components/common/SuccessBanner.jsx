import { CheckCircle2 } from 'lucide-react';

export default function SuccessBanner({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div
      role="status"
      className="flex items-start justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
    >
      <div className="flex items-start gap-2.5">
        <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-emerald-600" />
        <span>{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="text-emerald-600 hover:text-emerald-800 font-medium text-xs"
        >
          Dismiss
        </button>
      )}
    </div>
  );
}
