'use client';

import { OPEN_MEDICAL_CHAT_EVENT } from '@/src/features/medical-chat/MedicalChatWidget';
import { Reveal } from '@/src/shared/components/Reveal';
import { BUTTON_ON_NAVY } from './home-typography';

const SUGGESTED_QUESTION = 'Tôi nên khám chuyên khoa nào?';

export function HomeFinalCta() {
  function openChat() {
    window.dispatchEvent(new CustomEvent(OPEN_MEDICAL_CHAT_EVENT, { detail: { prompt: SUGGESTED_QUESTION } }));
  }

  return (
    <section aria-labelledby="final-cta-title" className="bg-navy">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-center lg:px-8">
        <Reveal>
          <h2 id="final-cta-title" className="text-2xl leading-tight font-bold tracking-tight text-white sm:text-3xl">
            Chưa biết nên khám chuyên khoa nào?
          </h2>
          <p className="mt-2 text-base leading-relaxed font-medium text-white/85">
            Mô tả triệu chứng bạn đang gặp, trợ lý chatbot sẽ gợi ý chuyên khoa phù hợp để đặt khám.
          </p>
        </Reveal>
        <Reveal delay={100} className="shrink-0">
          <button
            type="button"
            onClick={openChat}
            className={BUTTON_ON_NAVY}
          >
            Hỏi trợ lý y tế
          </button>
        </Reveal>
      </div>
    </section>
  );
}
