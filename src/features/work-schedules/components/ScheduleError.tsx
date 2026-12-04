interface ScheduleErrorProps {
  message: string;
  needsReload: boolean;
  showReload: boolean;
  disabled: boolean;
  onReload: () => void;
}

/** Inline error banner shown above the schedule grid. */
export function ScheduleError({ message, needsReload, showReload, disabled, onReload }: ScheduleErrorProps) {
  return (
    <div className="mx-5 mt-4 mb-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 sm:mx-6">
      <div role="alert">
        <p>{message}</p>
        {needsReload && <p className="mt-1">Các thay đổi chưa lưu vẫn được giữ trên màn hình để bạn xem lại.</p>}
      </div>
      {showReload && (
        <button className="mt-2 rounded px-2 py-1 font-semibold underline disabled:opacity-60" disabled={disabled} onClick={onReload} type="button">Tải lại lịch</button>
      )}
    </div>
  );
}
