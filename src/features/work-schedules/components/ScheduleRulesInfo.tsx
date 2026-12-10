'use client';
import { useEffect, useRef, useState } from 'react';
import { Info, X } from 'lucide-react';

const rules = [
  'Chỉ phân công ca trống hôm nay nếu ca chưa kết thúc.',
  'Ca đã công bố, ca đã qua, phòng ngừng hoạt động và ca có lịch hẹn hiệu lực đều bị khóa.',
  'Nếu còn thay đổi nháp chưa lưu, hãy lưu hoặc bỏ trước khi sửa ca đã công bố.',
  'Công bố chỉ áp dụng cho ca nháp hợp lệ của tuần và chuyên khoa đang xem.',
];

export function ScheduleRulesInfo() {
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={container} className="relative">
      <button type="button" aria-expanded={open} aria-controls="schedule-rules" aria-label="Quy tắc đặt lịch" title="Quy tắc đặt lịch"
        onClick={() => setOpen((value) => !value)}
        className="-my-1 grid size-8 place-items-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-primary-pressed">
        <Info aria-hidden="true" className="size-4" />
      </button>
      {open && (
        <div id="schedule-rules" role="dialog" aria-labelledby="schedule-rules-title"
          className="absolute top-full left-0 z-30 mt-2 w-[min(22rem,calc(100vw-2rem))] rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <p id="schedule-rules-title" className="mc-card-heading font-bold text-slate-900">Quy tắc đặt lịch</p>
            <button type="button" aria-label="Đóng quy tắc đặt lịch" onClick={() => setOpen(false)}
              className="grid size-7 shrink-0 place-items-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pressed">
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>
          <ul className="mt-2 list-disc space-y-1.5 pl-4 mc-caption text-slate-600">
            {rules.map((rule) => <li key={rule}>{rule}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}
