'use client';

import { OPEN_MEDICAL_CHAT_EVENT } from '@/src/features/medical-chat/MedicalChatWidget';

const SUGGESTED_QUESTION = 'Tôi nên khám chuyên khoa nào?';

export function HomeFinalCta() {
  function openChat() {
    window.dispatchEvent(new CustomEvent(OPEN_MEDICAL_CHAT_EVENT, { detail: { prompt: SUGGESTED_QUESTION } }));
  }

  return (
    <section aria-labelledby="final-cta-title" className="bg-brand-700">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-center lg:px-8">
        <div>
          <h2 id="final-cta-title" className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Chưa biết nên khám chuyên khoa nào?
          </h2>
          <p className="mt-2 text-base text-white/80">
            Mô tả triệu chứng bạn đang gặp, trợ lý chatbot sẽ gợi ý chuyên khoa phù hợp để đặt khám.
          </p>
        </div>
        <button
          type="button"
          onClick={openChat}
          className="shrink-0 rounded-lg bg-white px-7 py-3.5 text-base font-bold text-brand-700 transition-colors hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          Hỏi trợ lý y tế
        </button>
      </div>
    </section>
  );
}
