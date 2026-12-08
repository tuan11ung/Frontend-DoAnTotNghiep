'use client';

import { useState } from 'react';
import { Reveal } from '@/src/shared/components/Reveal';
import { BOOKING_JOURNEY_STEPS } from '../data/booking-journey';
import { BookNowLink } from './booking-journey/JourneyCtaLinks';
import { JourneyHeader } from './booking-journey/JourneyHeader';
import { JourneyStepDetail } from './booking-journey/JourneyStepDetail';
import { JourneyStepListDesktop } from './booking-journey/JourneyStepListDesktop';
import { JourneyStepperMobile } from './booking-journey/JourneyStepperMobile';

const LAST_INDEX = BOOKING_JOURNEY_STEPS.length - 1;

export function HomeBookingJourneySection() {
  const [activeIndex, setActiveIndex] = useState(0);

  function selectStep(index: number) {
    setActiveIndex(Math.max(0, Math.min(LAST_INDEX, index)));
  }

  return (
    <section
      id="home-journey"
      aria-labelledby="home-journey-title"
      className="scroll-mt-24 border-t border-slate-100 bg-white py-12 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <JourneyHeader />
        </Reveal>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-stretch lg:gap-8">
          <JourneyStepperMobile steps={BOOKING_JOURNEY_STEPS} activeIndex={activeIndex} onSelect={selectStep} />
          <JourneyStepListDesktop steps={BOOKING_JOURNEY_STEPS} activeIndex={activeIndex} onSelect={selectStep} />
          {/* [&>*]:flex-1 = phần tử con giãn đầy chiều cao như trước khi bọc Reveal */}
          <Reveal delay={100} className="flex min-w-0 flex-col [&>*]:flex-1">
            <JourneyStepDetail steps={BOOKING_JOURNEY_STEPS} activeIndex={activeIndex} />
          </Reveal>
        </div>

        <div className="mt-6 lg:hidden">
          <BookNowLink className="w-full" />
        </div>
      </div>
    </section>
  );
}
