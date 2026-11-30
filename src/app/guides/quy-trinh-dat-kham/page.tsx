import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CalendarCheck2, ClipboardCheck, CreditCard, FileHeart, Hospital, QrCode, Stethoscope } from 'lucide-react';
import { PublicHeader } from '@/src/shared/components/layout/PublicHeader';
import { PublicFooter } from '@/src/shared/components/layout/PublicFooter';
import { PatientBreadcrumb } from '@/src/shared/components/layout/PatientBreadcrumb';
import { publicContentWidth } from '@/src/shared/components/layout/public-content-width';

export const metadata: Metadata = {
  title: 'Quy trình đặt khám và khám bệnh | MedConnect',
  description: 'Tìm hiểu các bước đặt lịch, check-in, khám bệnh, thanh toán và xem kết quả trên MedConnect.',
};

const steps = [
  {
    title: 'Chọn hình thức khám',
    description: 'Chọn khám theo BHYT hoặc khám theo yêu cầu. Nếu chưa rõ chuyên khoa phù hợp, bạn có thể mô tả lý do khám để cơ sở hỗ trợ phân chuyên khoa.',
    note: 'Chuẩn bị thông tin người khám và thẻ BHYT nếu đăng ký khám theo BHYT.',
    icon: ClipboardCheck,
    href: '/booking',
    action: 'Bắt đầu đặt khám',
  },
  {
    title: 'Chọn cơ sở và khung giờ',
    description: 'Chọn bệnh viện, chuyên khoa và khung giờ còn chỗ. Khung giờ hiển thị là thời gian dự kiến đến check-in, không phải giờ bắt đầu khám.',
    note: 'Bạn có thể xem địa chỉ và mở chỉ đường Google Maps trước khi chọn.',
    icon: Hospital,
    href: '/hospitals',
    action: 'Xem bệnh viện',
  },
  {
    title: 'Xác nhận và nhận lịch hẹn',
    description: 'Kiểm tra lại người khám, cơ sở, thời gian và chi phí dự kiến rồi xác nhận. Sau khi đặt thành công, hệ thống hiển thị lịch hẹn cùng mã QR để xuất trình tại quầy.',
    note: 'Có thể mở lại thông tin lịch hẹn trong mục Lịch khám của tôi.',
    icon: CalendarCheck2,
    href: '/patient/appointments',
    action: 'Xem lịch khám',
  },
  {
    title: 'Đến cơ sở và check-in',
    description: 'Đến đúng cơ sở trong khung giờ đã chọn, xuất trình mã QR hoặc mã lịch hẹn và giấy tờ cần thiết để lễ tân đối chiếu, check-in và hướng dẫn tới phòng khám.',
    note: 'Sau check-in, bạn có thể theo dõi số thứ tự và hàng chờ trong Lịch khám.',
    icon: QrCode,
    href: '/patient/appointments',
    action: 'Theo dõi lịch khám',
  },
  {
    title: 'Khám bệnh và thực hiện chỉ định',
    description: 'Bác sĩ thăm khám và có thể chỉ định xét nghiệm, chẩn đoán hình ảnh hoặc dịch vụ cận lâm sàng khác khi cần. Kết quả được cập nhật theo từng dịch vụ.',
    note: 'Bạn chỉ thực hiện dịch vụ cận lâm sàng khi được bác sĩ chỉ định.',
    icon: Stethoscope,
    href: '/patient/results',
    action: 'Theo dõi kết quả',
  },
  {
    title: 'Thanh toán và xem kết quả',
    description: 'Kiểm tra hóa đơn, khoản được BHYT chi trả nếu có và số tiền cần thanh toán. Sau khám, mở Kết quả khám bệnh để xem thông tin lượt khám và kết quả đã có.',
    note: 'Cách thu tiền và thời điểm thanh toán có thể khác nhau theo cơ sở và loại dịch vụ.',
    icon: CreditCard,
    href: '/patient/payments',
    action: 'Xem hóa đơn',
  },
];

export default function BookingJourneyGuidePage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <PublicHeader />
      <main className="flex-1">
        <PatientBreadcrumb current="Quy trình đặt khám – khám bệnh" />
        <div className={`${publicContentWidth} py-8 sm:py-12`}>
          <div className="max-w-3xl">
            <p className="mb-3 text-xs font-bold uppercase tracking-widest text-blue-700">Hướng dẫn người bệnh</p>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Quy trình đặt khám – khám bệnh</h1>
            <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">Từ lúc chọn lịch đến khi nhận kết quả, bạn có thể theo dõi từng bước trên MedConnect. Hướng dẫn này áp dụng cho quy trình chung; cơ sở khám sẽ thông báo nếu có thủ tục riêng.</p>
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
            <ol className="relative space-y-4 border-l-2 border-blue-100 pl-5 sm:pl-7">
              {steps.map(({ title, description, note, icon: Icon, href, action }, index) => (
                <li key={title} className="relative rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <span aria-hidden="true" className="absolute top-6 -left-[34px] grid size-7 place-items-center rounded-full bg-blue-600 text-xs font-bold text-white ring-4 ring-slate-50 sm:-left-[42px]">{index + 1}</span>
                  <div className="flex items-start gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-700"><Icon className="size-5" aria-hidden="true" /></span>
                    <div className="min-w-0">
                      <h2 className="text-lg font-bold text-slate-900">{title}</h2>
                      <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
                      <p className="mt-3 text-xs leading-5 text-slate-500">{note}</p>
                      <Link href={href} className="mt-4 inline-flex min-h-10 items-center gap-1.5 rounded-lg font-semibold text-blue-700 hover:text-blue-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
                        {action}<ArrowRight className="size-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </li>
              ))}
            </ol>

            <aside className="rounded-xl border border-blue-100 bg-blue-50 p-5 lg:sticky lg:top-24" aria-labelledby="guide-preparation-title">
              <FileHeart className="size-6 text-blue-700" aria-hidden="true" />
              <h2 id="guide-preparation-title" className="mt-3 text-base font-bold text-slate-900">Trước khi đến khám</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-700">
                <li>Kiểm tra đúng người khám, cơ sở và khung giờ check-in.</li>
                <li>Mang giấy tờ tùy thân và thông tin BHYT nếu sử dụng.</li>
                <li>Lưu mã QR hoặc mở lại lịch hẹn trong tài khoản.</li>
              </ul>
              <Link href="/booking" className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
                Đặt lịch khám<ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </aside>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
