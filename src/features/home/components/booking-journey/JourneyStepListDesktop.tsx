import { Reveal } from '@/src/shared/components/Reveal';
import type { BookingJourneyStep } from '../../data/booking-journey';
import { FOCUS_RING } from './journey-styles';
import { useStepKeyboardNav } from './use-step-keyboard-nav';

interface JourneyStepListDesktopProps {
  steps: readonly BookingJourneyStep[];
  activeIndex: number;
  onSelect: (index: number) => void;
}

/** Desktop (lg+): danh sách dọc các bước. */
export function JourneyStepListDesktop({ steps, activeIndex, onSelect }: JourneyStepListDesktopProps) {
  const { refs, onKeyDown } = useStepKeyboardNav(steps.length, onSelect);

  return (
    <ol className="hidden lg:flex lg:flex-col lg:gap-2" aria-label={`Danh sách ${steps.length} bước quy trình khám bệnh`}>
      {steps.map((step, index) => {
        const selected = index === activeIndex;
        return (
          <li key={step.stepNumber} className="flex-1">
            <Reveal delay={index * 70} className="h-full">
            <button
              ref={element => {
                refs.current[index] = element;
              }}
              type="button"
              aria-current={selected ? 'step' : undefined}
              onClick={() => onSelect(index)}
              onKeyDown={event => onKeyDown(event, index)}
              className={`flex h-full min-h-11 w-full items-center gap-3 rounded-lg border px-4 py-2 text-left transition-colors ${FOCUS_RING} ${
                selected
                  ? 'border-tint-border bg-tint text-slate-900 shadow-xs'
                  : 'border-transparent bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span
                aria-hidden="true"
                className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold tabular-nums transition-colors ${
                  selected ? 'bg-primary text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {step.stepNumber}
              </span>
              <span
                className={`min-w-0 flex-1 truncate text-sm ${
                  selected ? 'font-semibold text-primary-pressed' : 'font-semibold text-slate-700'
                }`}
              >
                {step.shortTitle}
              </span>
            </button>
            </Reveal>
          </li>
        );
      })}
    </ol>
  );
}
