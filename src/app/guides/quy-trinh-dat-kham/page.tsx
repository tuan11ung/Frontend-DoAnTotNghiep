import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, FileHeart } from 'lucide-react';
import { BOOKING_JOURNEY_STEPS } from '@/src/features/home/data/booking-journey';
import { PublicHeader } from '@/src/shared/components/layout/PublicHeader';
import { PublicFooter } from '@/src/shared/components/layout/PublicFooter';
import { PatientBreadcrumb } from '@/src/shared/components/layout/PatientBreadcrumb';
import { publicContentWidth } from '@/src/shared/components/layout/public-content-width';

export const metadata: Metadata = {
  title: 'Quy trình đặt khám và khám bệnh | MedConnect',
  description:
    'Hướng dẫn đầy đủ 8 bước đặt lịch khám online, check-in tại bệnh viện, vào hàng chờ, khám và làm dịch vụ CLS, thanh toán đến khi hoàn thành nhận đơn thuốc.',
};

export default function BookingJourneyGuidePage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <PublicHeader />
      <main className="flex-1">
        <PatientBreadcrumb current="Quy trình đặt khám – khám bệnh" />
        <div className={`${publicContentWidth} py-8 sm:py-12`}>
          <div className="max-w-3xl">
            <p className="mb-3 text-xs font-bold uppercase tracking-widest text-blue-700">Hướng dẫn người bệnh</p>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Quy trình đặt khám – khám bệnh 8 bước
            </h1>
            <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
              Từ lúc đặt lịch online đến khi quay lại phòng khám nhận kết quả và đơn thuốc, bạn có thể theo dõi từng bước trên MedConnect. Quy trình này áp dụng cho lộ trình chung tại cơ sở; bệnh viện sẽ hướng dẫn thêm nếu có thủ tục riêng.
            </p>
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
            <ol className="relative space-y-4 border-l-2 border-blue-100 pl-5 sm:pl-7">
              {BOOKING_JOURNEY_STEPS.map(({ stepNumber, title, description, note, icon: Icon, href, action }) => (
                <li key={stepNumber} className="relative rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <span
                    aria-hidden="true"
                    className="absolute top-6 -left-[34px] grid size-7 place-items-center rounded-full bg-blue-600 text-xs font-bold text-white ring-4 ring-slate-50 sm:-left-[42px]"
                  >
                    {stepNumber}
                  </span>
                  <div className="flex items-start gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-700">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="text-lg font-bold text-slate-900">{title}</h2>
                      <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
                      <p className="mt-3 text-xs leading-5 text-slate-500">{note}</p>
                      {href && action && (
                        <Link
                          href={href}
                          className="mt-4 inline-flex min-h-10 items-center gap-1.5 rounded-lg font-semibold text-blue-700 hover:text-blue-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                        >
                          {action}
                          <ArrowRight className="size-4" aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ol>

            <aside
              className="rounded-xl border border-blue-100 bg-blue-50 p-5 lg:sticky lg:top-24"
              aria-labelledby="guide-preparation-title"
            >
              <FileHeart className="size-6 text-blue-700" aria-hidden="true" />
              <h2 id="guide-preparation-title" className="mt-3 text-base font-bold text-slate-900">
                Trước khi đến khám
              </h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-700">
                <li>Kiểm tra đúng hồ sơ người khám, bệnh viện và khung giờ check-in.</li>
                <li>Mang giấy tờ tùy thân và thông tin BHYT nếu đăng ký khám BHYT.</li>
                <li>Lưu mã QR hoặc mở lại lịch hẹn trong tài khoản khi tới quầy.</li>
              </ul>
              <Link
                href="/booking"
                className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                Đặt lịch khám
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </aside>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
