import type { BookingJourneyStep } from '../../data/booking-journey';
import { FOCUS_RING } from './journey-styles';
import { useStepKeyboardNav } from './use-step-keyboard-nav';

interface JourneyStepperMobileProps {
  steps: readonly BookingJourneyStep[];
  activeIndex: number;
  onSelect: (index: number) => void;
}

function stepClass(index: number, activeIndex: number) {
  if (index === activeIndex) return 'bg-brand-700 text-white shadow-xs ring-4 ring-brand-100';
  if (index < activeIndex) return 'border border-brand-200 bg-brand-50 text-brand-800 hover:bg-brand-100/80';
  return 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50';
}

/** Mobile/tablet (< lg): thanh tiến trình 1..8 gọn, không cắt chữ. */
export function JourneyStepperMobile({ steps, activeIndex, onSelect }: JourneyStepperMobileProps) {
  const { refs, onKeyDown } = useStepKeyboardNav(steps.length, onSelect);
  const lastIndex = Math.max(steps.length - 1, 1);
  const progressPercent = (activeIndex / lastIndex) * 100;

  return (
    <div className="relative lg:hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-1/2 h-0.5 -translate-y-1/2 bg-slate-200 sm:inset-x-5"
      >
        <div className="h-full bg-brand-700 transition-all duration-300" style={{ width: `${progressPercent}%` }} />
      </div>

      <ol className="relative flex items-center justify-between" aria-label="Chọn bước quy trình khám bệnh">
        {steps.map((step, index) => (
          <li key={step.stepNumber}>
            <button
              ref={element => {
                refs.current[index] = element;
              }}
              type="button"
              aria-label={`Bước ${step.stepNumber}: ${step.shortTitle}`}
              aria-current={index === activeIndex ? 'step' : undefined}
              onClick={() => onSelect(index)}
              onKeyDown={event => onKeyDown(event, index)}
              className={`relative z-10 grid size-8 min-[375px]:size-9 shrink-0 place-items-center rounded-full text-xs font-extrabold tabular-nums transition-all sm:size-10 sm:text-sm ${FOCUS_RING} ${stepClass(index, activeIndex)}`}
            >
              {step.stepNumber}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
