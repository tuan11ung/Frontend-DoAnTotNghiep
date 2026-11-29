'use client';

import { MessageCircle } from 'lucide-react';
import { openMedicalChat } from './MedicalChatWidget';

export function MedicalChatLanding() {
  return <section className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
    <h1 className="text-2xl font-bold text-slate-900">Chatbot y tế</h1>
    <p className="mt-3 text-slate-600">Trao đổi với trợ lý AI bằng khung chat ở góc dưới bên phải. Bạn có thể thu nhỏ khung và tiếp tục xem website.</p>
    <p className="mt-2 text-sm text-slate-500">30 lượt hỏi–đáp gần nhất được lưu trên trình duyệt này. Thông tin chỉ để tham khảo, không thay thế khám bác sĩ.</p>
    <button type="button" onClick={openMedicalChat} className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
      <MessageCircle aria-hidden="true" className="size-5" />Mở khung chat
    </button>
  </section>;
}
