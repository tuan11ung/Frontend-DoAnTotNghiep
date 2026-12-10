export function AdminListLoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return <div role="alert" className="flex flex-wrap items-center gap-3 px-5 py-3 mc-body text-rose-700">
    <span>{message}</span>
    <button type="button" className="min-h-10 rounded-lg border border-slate-300 px-3 mc-button-text font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-primary-pressed" onClick={onRetry}>
      Thử lại
    </button>
  </div>;
}
