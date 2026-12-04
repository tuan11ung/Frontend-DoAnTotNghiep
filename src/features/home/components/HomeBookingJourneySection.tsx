'use client';

import { type KeyboardEvent, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Check, ClipboardList } from 'lucide-react';
import { BOOKING_JOURNEY_STEPS } from '../data/booking-journey';

export function HomeBookingJourneySection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const mobileStepRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const desktopStepRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const activeStep = BOOKING_JOURNEY_STEPS[activeIndex] ?? BOOKING_JOURNEY_STEPS[0];
  const progressPercent = (activeIndex / (BOOKING_JOURNEY_STEPS.length - 1)) * 100;

  function selectStep(nextIndex: number, focusTarget?: 'mobile' | 'desktop') {
    const bounded = Math.max(0, Math.min(BOOKING_JOURNEY_STEPS.length - 1, nextIndex));
    setActiveIndex(bounded);
    if (focusTarget === 'mobile') {
      mobileStepRefs.current[bounded]?.focus();
    } else if (focusTarget === 'desktop') {
      desktopStepRefs.current[bounded]?.focus();
    }
  }

  function handleStepKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
    focusTarget: 'mobile' | 'desktop',
  ) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      event.preventDefault();
      selectStep((index + 1) % BOOKING_JOURNEY_STEPS.length, focusTarget);
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      event.preventDefault();
      selectStep((index - 1 + BOOKING_JOURNEY_STEPS.length) % BOOKING_JOURNEY_STEPS.length, focusTarget);
    } else if (event.key === 'Home') {
      event.preventDefault();
      selectStep(0, focusTarget);
    } else if (event.key === 'End') {
      event.preventDefault();
      selectStep(BOOKING_JOURNEY_STEPS.length - 1, focusTarget);
    }
  }

  return (
    <section
      id="home-journey"
      aria-labelledby="home-journey-title"
      className="scroll-mt-24 border-t border-slate-100 bg-white py-10 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-4 sm:mb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-2 flex items-center gap-2 text-xs font-bold tracking-wider text-blue-700 uppercase">
              <ClipboardList className="size-4" aria-hidden="true" />
              Hướng dẫn đi khám
            </p>
            <h2 id="home-journey-title" className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Quy trình đặt khám – khám bệnh 8 bước
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
              Chọn từng bước để xem chi tiết hành trình từ lúc đặt lịch online đến khi nhận kết quả và đơn thuốc.
            </p>
            <Link
              href="/guides/quy-trinh-dat-kham"
              className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold text-blue-700 hover:text-blue-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 lg:hidden"
            >
              Xem toàn bộ hướng dẫn
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="hidden shrink-0 flex-wrap items-center gap-3 lg:flex">
            <Link
              href="/guides/quy-trinh-dat-kham"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-blue-200 bg-white px-4 py-2.5 text-sm font-bold text-blue-700 shadow-xs transition-colors hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              Xem toàn bộ hướng dẫn
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/booking"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              Đặt lịch ngay
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-stretch lg:gap-8">
          {/* Mobile & Tablet (< lg): thanh tiến trình 1..8 gọn, không cắt chữ */}
          <div className="relative lg:hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-4 top-1/2 h-0.5 -translate-y-1/2 bg-slate-200 sm:inset-x-5"
            >
              <div
                className="h-full bg-blue-600 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <ol
              className="relative flex items-center justify-between"
              aria-label="Chọn bước quy trình khám bệnh"
            >
              {BOOKING_JOURNEY_STEPS.map((step, index) => {
                const selected = index === activeIndex;
                const completed = index < activeIndex;
                return (
                  <li key={step.stepNumber}>
                    <button
                      ref={element => { mobileStepRefs.current[index] = element; }}
                      type="button"
                      style={{ borderRadius: '9999px' }}
                      aria-label={`Bước ${step.stepNumber}: ${step.shortTitle}`}
                      aria-pressed={selected}
                      aria-current={selected ? 'step' : undefined}
                      onClick={() => selectStep(index)}
                      onKeyDown={event => handleStepKeyDown(event, index, 'mobile')}
                      className={`relative z-10 grid size-8 min-[375px]:size-9 shrink-0 place-items-center text-xs font-extrabold tabular-nums transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:size-10 sm:text-sm ${
                        selected
                          ? 'bg-blue-600 text-white shadow-xs ring-4 ring-blue-100'
                          : completed
                            ? 'border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100/80'
                            : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {step.stepNumber}
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Desktop (lg+): danh sách dọc 8 bước */}
          <ol
            className="hidden lg:block lg:space-y-1.5"
            aria-label="Danh sách 8 bước quy trình khám bệnh"
          >
            {BOOKING_JOURNEY_STEPS.map((step, index) => {
              const selected = index === activeIndex;
              return (
                <li key={step.stepNumber}>
                  <button
                    ref={element => { desktopStepRefs.current[index] = element; }}
                    type="button"
                    aria-pressed={selected}
                    aria-current={selected ? 'step' : undefined}
                    onClick={() => selectStep(index)}
                    onKeyDown={event => handleStepKeyDown(event, index, 'desktop')}
                    className={`flex min-h-11 w-full items-center gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                      selected
                        ? 'border-blue-200 bg-blue-50/90 text-slate-900 shadow-xs'
                        : 'border-transparent bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-extrabold tabular-nums transition-colors ${
                        selected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {step.stepNumber}
                    </span>
                    <span className={`min-w-0 flex-1 truncate text-sm ${selected ? 'font-bold text-blue-950' : 'font-semibold text-slate-800'}`}>
                      {step.shortTitle}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <div
            aria-live="polite"
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-8"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center rounded-full bg-blue-600 px-3 py-1 text-xs font-bold text-white tabular-nums">
                  Bước {activeStep.stepNumber}
                </span>
                <span className="text-xs font-semibold text-blue-700">
                  {activeStep.phase}
                </span>
              </div>

              <div className="mt-4 grid sm:mt-5">
                {BOOKING_JOURNEY_STEPS.map(step => (
                  <p
                    key={`title-sizer-${step.stepNumber}`}
                    aria-hidden="true"
                    className="invisible pointer-events-none col-start-1 row-start-1 select-none text-lg leading-snug font-extrabold sm:text-2xl"
                  >
                    {step.title}
                  </p>
                ))}
                <h3 className="col-start-1 row-start-1 text-lg leading-snug font-extrabold text-slate-900 sm:text-2xl">
                  {activeStep.title}
                </h3>
              </div>

              <p className="mt-3 text-sm font-bold text-slate-800">Bạn cần làm gì?</p>
              <ul className="mt-2.5 space-y-2.5">
                {[0, 1, 2].map(taskIndex => (
                  <li key={taskIndex} className="grid">
                    {BOOKING_JOURNEY_STEPS.map(step => (
                      <div
                        key={`task-sizer-${step.stepNumber}-${taskIndex}`}
                        aria-hidden="true"
                        className="invisible pointer-events-none col-start-1 row-start-1 flex items-start gap-2.5 text-sm leading-6 select-none"
                      >
                        <span className="mt-1 size-4.5 shrink-0" />
                        <span>{step.tasks[taskIndex] ?? ''}</span>
                      </div>
                    ))}
                    <div className="col-start-1 row-start-1 flex items-start gap-2.5 text-sm leading-6 text-slate-700">
                      <span
                        aria-hidden="true"
                        className="mt-1 grid size-4.5 shrink-0 place-items-center rounded-full bg-blue-600 text-white"
                      >
                        <Check className="size-3" strokeWidth={3} />
                      </span>
                      <span>{activeStep.tasks[taskIndex]}</span>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-5 grid rounded-xl border border-blue-100/80 bg-blue-50/85 px-4 py-3.5">
                {BOOKING_JOURNEY_STEPS.map(step => (
                  <div
                    key={`note-sizer-${step.stepNumber}`}
                    aria-hidden="true"
                    className="invisible pointer-events-none col-start-1 row-start-1 select-none"
                  >
                    <p className="text-sm font-bold">Lưu ý</p>
                    <p className="mt-1 text-sm leading-6">{step.note}</p>
                  </div>
                ))}
                <div className="col-start-1 row-start-1">
                  <p className="text-sm font-bold text-blue-700">Lưu ý</p>
                  <p className="mt-1 text-sm leading-6 text-slate-700">{activeStep.note}</p>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-3 border-t border-slate-200/80 pt-4 sm:mt-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:pt-5">
              <div className="order-2 grid grid-cols-2 gap-3 sm:order-1 sm:flex sm:items-center sm:gap-2">
                <button
                  type="button"
                  disabled={activeIndex === 0}
                  onClick={() => selectStep(activeIndex - 1)}
                  className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <ArrowLeft className="size-3.5" aria-hidden="true" />
                  Bước trước
                </button>
                <button
                  type="button"
                  disabled={activeIndex === BOOKING_JOURNEY_STEPS.length - 1}
                  onClick={() => selectStep(activeIndex + 1)}
                  className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Bước tiếp
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </button>
              </div>
              <div className="order-1 flex min-h-9 items-center justify-center sm:order-2 sm:min-h-0 sm:justify-end">
                {activeStep.href && activeStep.action && (
                  <Link
                    href={activeStep.href}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-sm font-bold text-blue-700 hover:text-blue-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                  >
                    {activeStep.action}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 lg:hidden">
          <Link
            href="/booking"
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            Đặt lịch ngay
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
