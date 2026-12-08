import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { BookingJourneyStep } from '../../data/booking-journey';
import { FOCUS_RING } from './journey-styles';
import { StablePanel } from './StablePanel';
import { ACCENT_LABEL, DETAIL_TITLE } from '@/src/shared/styles/public-typography';

interface JourneyStepDetailProps {
  steps: readonly BookingJourneyStep[];
  activeIndex: number;
}

function TaskRow({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-3 text-sm leading-6 font-medium text-ink-muted">
      <span aria-hidden="true" className="mt-[9px] size-1.5 shrink-0 rounded-full bg-primary" />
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
        <div className="rounded-xl bg-white px-4 py-3">
          <p className={ACCENT_LABEL}>Lưu ý</p>
          <p className="mt-1 text-sm leading-6 font-medium text-ink-muted">{step.note}</p>
        </div>
      )}
      {hasAction && (
        <div className="flex justify-center sm:justify-end">
          <Link
            href={step.href!}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-sm font-bold text-primary hover:text-primary-pressed hover:underline ${FOCUS_RING}`}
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
    <div aria-live="polite" className="rounded-2xl border border-tint-border bg-tint p-5 sm:p-8">
      {/* key đổi theo bước -> nội dung gắn lại và chạy hiệu ứng mờ vào + trượt lên. */}
      <div key={activeIndex} className="content-swap-in">
      <p className={ACCENT_LABEL}>{step.phase}</p>

      <StablePanel
        className="mt-3"
        items={steps}
        active={step}
        render={s => <h3 className={DETAIL_TITLE}>{s.title}</h3>}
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
