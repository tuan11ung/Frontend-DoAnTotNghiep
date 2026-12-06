'use client';

import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import { Baby, Bone, Brain, Ear, Eye, HeartPulse, Smile, Stethoscope } from 'lucide-react';
import { OPEN_MEDICAL_CHAT_EVENT } from '@/src/features/medical-chat/MedicalChatWidget';

type Specialty = { name: string; icon: LucideIcon };

const SPECIALTIES: Specialty[] = [
  { name: 'Nội khoa', icon: Stethoscope },
  { name: 'Tim mạch', icon: HeartPulse },
  { name: 'Nhi khoa', icon: Baby },
  { name: 'Thần kinh', icon: Brain },
  { name: 'Tai Mũi Họng', icon: Ear },
  { name: 'Mắt', icon: Eye },
  { name: 'Cơ xương khớp', icon: Bone },
  { name: 'Răng Hàm Mặt', icon: Smile },
];

export function HomeSpecialtiesSection() {
  const openChat = () => {
    window.dispatchEvent(new Event(OPEN_MEDICAL_CHAT_EVENT));
  };

  return (
    <section aria-labelledby="specialties-title" className="bg-surface py-14 sm:py-20">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_22rem] lg:px-8">
        <div>
          <h2 id="specialties-title" className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Chuyên khoa phổ biến
          </h2>
          <p className="mt-3 max-w-xl text-base text-ink-muted">Chọn chuyên khoa để xem bệnh viện có lịch khám phù hợp.</p>
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {SPECIALTIES.map(item => {
              const Icon = item.icon;
              return (
                <li key={item.name}>
                  <Link
                    href={`/search?specialty=${encodeURIComponent(item.name)}`}
                    className="flex h-full flex-col items-start gap-3 rounded-xl bg-white p-4 text-ink transition-colors hover:bg-brand-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
                  >
                    <Icon aria-hidden="true" className="size-6 text-accent-strong" />
                    <span className="text-sm font-bold">{item.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Lối vào chatbot gợi ý chuyên khoa */}
        <aside className="flex flex-col justify-between rounded-2xl bg-brand-700 p-7 text-white">
          <div>
            <h3 className="text-xl font-bold leading-snug">Không biết nên khám khoa nào?</h3>
            <p className="mt-3 text-sm leading-relaxed text-white/80">
              Mô tả triệu chứng, trợ lý sẽ gợi ý chuyên khoa phù hợp để bạn đặt lịch. Gợi ý chỉ để tham khảo, không thay
              cho chẩn đoán của bác sĩ.
            </p>
          </div>
          <button
            type="button"
            onClick={openChat}
            className="mt-8 self-start rounded-lg bg-white px-5 py-3 text-sm font-bold text-brand-700 transition-colors hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Hỏi trợ lý
          </button>
        </aside>
      </div>
    </section>
  );
}
