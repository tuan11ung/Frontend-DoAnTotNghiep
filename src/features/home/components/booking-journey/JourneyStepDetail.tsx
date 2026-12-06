import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { BookingJourneyStep } from '../../data/booking-journey';
import { FOCUS_RING } from './journey-styles';
import { StablePanel } from './StablePanel';

interface JourneyStepDetailProps {
  steps: readonly BookingJourneyStep[];
  activeIndex: number;
}

function TaskRow({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-3 text-sm leading-6 text-slate-700">
      <span aria-hidden="true" className="mt-[9px] size-1.5 shrink-0 rounded-full bg-brand-700" />
      <span>{text}</span>
    </div>
  );
}

/** Lưu ý và link hành động của bước (cả hai đều tùy chọn), nằm ngay dưới danh sách việc cần làm. */
function StepExtras({ step }: { step: BookingJourneyStep }) {
  const hasAction = step.href && step.action;
  if (!step.note && !hasAction) return null;

  return (
    <div className="space-y-4">
      {step.note && (
        // Hộp lưu ý chỉ dùng nền nhạt, không viền: panel cha đã có viền nên viền thứ hai là thừa.
        <div className="rounded-xl bg-brand-50/85 px-4 py-3">
          <p className="text-sm font-bold text-brand-800">Lưu ý</p>
          <p className="mt-1 text-sm leading-6 text-slate-700">{step.note}</p>
        </div>
      )}
      {hasAction && (
        <div className="flex justify-center sm:justify-end">
          <Link
            href={step.href!}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-sm font-bold text-brand-800 hover:text-brand-900 hover:underline ${FOCUS_RING}`}
          >
            {step.action}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}

/** Panel chi tiết của bước đang chọn. Chiều cao luôn bằng bước dài nhất nên không nhảy layout. */
export function JourneyStepDetail({ steps, activeIndex }: JourneyStepDetailProps) {
  const step = steps[activeIndex];

  return (
    // Nhịp dọc trong panel tăng dần theo cấp: giai đoạn → tiêu đề (12) → việc cần làm (16) → lưu ý/link (24).
    <div aria-live="polite" className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-8">
      {/* key đổi theo bước -> nội dung gắn lại và chạy hiệu ứng mờ vào + trượt lên. */}
      <div key={activeIndex} className="content-swap-in">
      <p className="text-xs font-semibold text-brand-800">{step.phase}</p>

      <StablePanel
        className="mt-3"
        items={steps}
        active={step}
        render={s => <h3 className="text-lg leading-snug font-extrabold text-slate-900 sm:text-2xl">{s.title}</h3>}
      />

      <StablePanel
        className="mt-4"
        items={steps}
        active={step}
        render={s => (
          <ul className="space-y-3">
            {s.tasks.map(task => (
              <li key={task}>
                <TaskRow text={task} />
              </li>
            ))}
          </ul>
        )}
      />

      {/* Giữ chỗ theo bước có nhiều nội dung nhất để chiều cao panel không đổi. */}
      <StablePanel className="mt-6" items={steps} active={step} render={s => <StepExtras step={s} />} />
      </div>
    </div>
  );
}
