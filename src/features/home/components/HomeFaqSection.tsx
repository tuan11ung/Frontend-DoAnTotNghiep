import { ChevronDown } from 'lucide-react';

type Faq = { question: string; answer: string };

// Câu trả lời cần khớp quy định thực tế của hệ thống; chỉnh lại nếu nghiệp vụ khác.
const FAQS: Faq[] = [
  {
    question: 'Đặt lịch khám có mất phí không?',
    answer: 'Đặt lịch trên hệ thống không thu thêm phí. Bạn thanh toán chi phí khám tại bệnh viện theo bảng giá của bệnh viện.',
  },
  {
    question: 'Tôi có dùng thẻ BHYT khi đặt lịch được không?',
    answer: 'Có. Khi đặt lịch, chọn khám có BHYT và nhập thông tin thẻ. Mang theo thẻ BHYT và giấy tờ tùy thân khi đến khám.',
  },
  {
    question: 'Làm sao để hủy hoặc đổi lịch đã đặt?',
    answer: 'Vào mục lịch khám của tôi, chọn lịch cần thay đổi rồi bấm hủy lịch. Sau đó đặt lại khung giờ mới.',
  },
  {
    question: 'Nên đến bệnh viện trước giờ hẹn bao lâu?',
    answer: 'Nên đến trước khoảng 15–30 phút để làm thủ tục tiếp đón và xuất trình phiếu khám.',
  },
  {
    question: 'Trợ lý gợi ý chuyên khoa có thay được bác sĩ không?',
    answer: 'Không. Trợ lý chỉ gợi ý chuyên khoa nên khám dựa trên mô tả của bạn. Khi có dấu hiệu cấp cứu, hãy gọi 115 hoặc đến cơ sở y tế gần nhất.',
  },
];

export function HomeFaqSection() {
  return (
    <section aria-labelledby="faq-title" className="bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <h2 id="faq-title" className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          Câu hỏi thường gặp
        </h2>
        <div className="mt-8 divide-y divide-brand-100 border-y border-brand-100">
          {FAQS.map(item => (
            <details key={item.question} className="faq-details group py-1">
              <summary className="flex list-none items-center justify-between gap-4 rounded-lg py-4 text-left text-base font-bold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 [&::-webkit-details-marker]:hidden">
                {item.question}
                <ChevronDown aria-hidden="true" className="size-5 shrink-0 text-ink-muted transition-transform group-open:rotate-180 motion-reduce:transition-none" />
              </summary>
              <p className="pb-5 pr-9 text-base leading-relaxed text-ink-muted">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
