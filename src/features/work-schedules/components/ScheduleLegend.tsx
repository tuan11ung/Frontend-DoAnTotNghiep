import { Lock } from 'lucide-react';

// Swatch classes mirror the grid cells so the legend reads as a key for them.
const items = [
  { label: 'Có thể phân công', swatch: 'bg-white border border-dashed border-slate-400' },
  { label: 'Đã khóa', swatch: 'bg-[repeating-linear-gradient(135deg,#e2e8f0_0_3px,#f8fafc_3px_6px)] border border-slate-300', icon: true },
  { label: 'Hôm nay', swatch: 'bg-blue-50 border-2 border-blue-600' },
  { label: 'Chưa lưu', swatch: 'bg-amber-50 border border-amber-300 border-l-4 border-l-amber-700' },
  { label: 'Bản nháp', swatch: 'bg-emerald-50 border border-dashed border-emerald-600' },
  { label: 'Đã công bố', swatch: 'bg-blue-100 border border-blue-400' },
];

export function ScheduleLegend() {
  return (
    <ul aria-label="Chú thích ô lịch" className="mx-4 mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 sm:mx-5 mc-caption text-slate-700">
      {items.map(item => (
        <li key={item.label} className="flex items-center gap-2">
          <span aria-hidden="true" className={`relative grid size-4 shrink-0 place-items-center rounded-sm ${item.swatch}`}>
            {item.icon && <Lock className="size-2.5 text-slate-700" />}
          </span>
          <span className="font-semibold text-slate-800">{item.label}</span>
        </li>
      ))}
    </ul>
  );
}
