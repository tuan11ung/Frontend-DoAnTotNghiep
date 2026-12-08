import { ChevronDown } from 'lucide-react';
import { Reveal } from '@/src/shared/components/Reveal';
import { BODY_TEXT, SECTION_TITLE } from '@/src/shared/styles/public-typography';

type Faq = { question: string; answer: string[] }; // answer: mỗi phần tử là một đoạn văn

// Câu trả lời cần khớp quy định thực tế của hệ thống; chỉnh lại nếu nghiệp vụ khác.
const FAQS: Faq[] = [
  {
    question: 'Đặt lịch khám trực tuyến gồm những bước nào?',
    answer: [
      'Bạn chọn hồ sơ người bệnh, chuyên khoa, bệnh viện, hình thức khám và khung giờ, rồi xác nhận.',
      'Sau khi đặt, bạn nhận phiếu khám có mã QR trong mục lịch khám.',
    ],
  },
  {
    question: 'Tôi đặt lịch cho cha mẹ hoặc con được không?',
    answer: [
      'Được. Bạn thêm hồ sơ người thân vào tài khoản, rồi chọn hồ sơ đó khi đặt lịch.',
      'Lịch khám và kết quả được theo dõi theo từng hồ sơ.',
    ],
  },
  {
    question: 'Khám bằng BHYT cần chuẩn bị gì?',
    answer: [
      'Khi đặt lịch, chọn khám theo BHYT và nhập thông tin thẻ. Mức chi trả hiển thị chỉ là dự kiến.',
      'Khi đi khám, mang CCCD hoặc hộ chiếu và thẻ BHYT (hoặc VssID, VNeID). Lễ tân sẽ kiểm tra khi tiếp nhận.',
    ],
  },
  {
    question: 'Tôi thanh toán bằng cách nào?',
    answer: [
      'Bạn thanh toán trực tuyến qua VNPAY khi khả dụng, hoặc trả tiền mặt tại quầy.',
      'Dịch vụ xét nghiệm, chẩn đoán hình ảnh phải thanh toán xong mới được thực hiện.',
    ],
  },
  {
    question: 'Đến bệnh viện thì làm gì để được khám?',
    answer: [
      'Xuất trình mã QR tại quầy để check-in và nhận số thứ tự.',
      'Khung giờ bạn đã chọn là giờ nên có mặt, không phải giờ bắt đầu khám.',
    ],
  },
  {
    question: 'Tôi muốn hủy hoặc đổi lịch?',
    answer: [
      'Mở lịch trong mục lịch khám, chọn hủy và nêu lý do. Muốn đổi giờ thì hủy rồi đặt lịch mới.',
      'Việc hoàn phí theo chính sách của từng cơ sở. Nếu cơ sở chưa công bố, hãy liên hệ trực tiếp.',
    ],
  },
  {
    question: 'Xem kết quả và đơn thuốc ở đâu?',
    answer: [
      'Đăng nhập và mở mục kết quả khám để xem kết quả, đơn thuốc đã được cung cấp cho từng lần khám.',
    ],
  },
  {
    question: 'Trợ lý gợi ý chuyên khoa có thay được bác sĩ không?',
    answer: [
      'Không. Gợi ý của trợ lý chỉ để tham khảo.',
      'Khi có dấu hiệu cấp cứu, hãy gọi 115 hoặc đến cơ sở y tế gần nhất.',
    ],
  },
];

export function HomeFaqSection() {
  return (
    <section aria-labelledby="faq-title" className="bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <Reveal>
          <h2 id="faq-title" className={SECTION_TITLE}>
            Câu hỏi thường gặp
          </h2>
        </Reveal>
        <Reveal delay={100}>
          <div className="mt-8 divide-y divide-tint-border border-y border-tint-border">
            {FAQS.map(item => (
              <details key={item.question} className="faq-details group py-1">
                <summary className="flex list-none items-center justify-between gap-4 rounded-lg py-4 text-left text-base font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
                  {item.question}
                  <ChevronDown aria-hidden="true" className="size-5 shrink-0 text-ink-muted transition-transform group-open:rotate-180 motion-reduce:transition-none" />
                </summary>
                <div className={`space-y-3 pb-5 pr-9 ${BODY_TEXT}`}>
                  {item.answer.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                </div>
              </details>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
