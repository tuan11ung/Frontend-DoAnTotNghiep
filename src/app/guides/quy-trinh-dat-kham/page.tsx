import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Check, FileHeart } from 'lucide-react';
import { BOOKING_JOURNEY_STEPS } from '@/src/features/home/data/booking-journey';
import { PublicHeader } from '@/src/shared/components/layout/PublicHeader';
import { PublicFooter } from '@/src/shared/components/layout/PublicFooter';
import { PatientBreadcrumb } from '@/src/shared/components/layout/PatientBreadcrumb';
import { publicContentWidth } from '@/src/shared/components/layout/public-content-width';

export const metadata: Metadata = {
  title: 'Quy trình đặt khám và khám bệnh | MedConnect',
  description:
    `Hướng dẫn đầy đủ ${BOOKING_JOURNEY_STEPS.length} bước đặt lịch khám online, check-in và vào hàng chờ, khám, thanh toán và làm dịch vụ CLS, đến khi nhận kết quả và đơn thuốc.`,
};

export default function BookingJourneyGuidePage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <PublicHeader />
      <main className="flex-1">
        <PatientBreadcrumb current="Quy trình đặt khám – khám bệnh" />
        <div className={`${publicContentWidth} py-6 sm:py-12`}>
          <div className="max-w-3xl">
            <p className="mb-2.5 text-xs font-bold uppercase tracking-widest text-blue-700 sm:mb-3">Hướng dẫn người bệnh</p>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Quy trình đặt khám – khám bệnh {BOOKING_JOURNEY_STEPS.length} bước
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-600 sm:mt-4 sm:text-base sm:leading-7">
              Từ lúc đặt lịch online đến khi quay lại phòng khám nhận kết quả và đơn thuốc, bạn có thể theo dõi từng bước trên MedConnect. Quy trình này áp dụng cho lộ trình chung tại cơ sở; bệnh viện sẽ hướng dẫn thêm nếu có thủ tục riêng.
            </p>
          </div>

          <div className="mt-6 grid gap-6 sm:mt-8 sm:gap-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
            <ol className="space-y-3.5 sm:relative sm:space-y-4 sm:border-l-2 sm:border-blue-100 sm:pl-7">
              {BOOKING_JOURNEY_STEPS.map(({ stepNumber, phase, title, tasks, note, icon: Icon, href, action }) => (
                <li key={stepNumber} className="relative rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
                  <span
                    aria-hidden="true"
                    className="hidden sm:absolute sm:top-6 sm:-left-[42px] sm:grid sm:size-7 sm:place-items-center sm:rounded-full sm:bg-blue-600 sm:text-xs sm:font-bold sm:text-white sm:ring-4 sm:ring-slate-50"
                  >
                    {stepNumber}
                  </span>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                    <div className="flex items-center justify-between gap-3 sm:block">
                      <div className="flex items-center gap-2.5 sm:hidden">
                        <span
                          aria-hidden="true"
                          className="grid size-7 shrink-0 place-items-center rounded-full bg-blue-600 text-xs font-bold text-white tabular-nums"
                        >
                          {stepNumber}
                        </span>
                        <span className="text-xs font-semibold text-blue-700">{phase}</span>
                      </div>
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-700 sm:size-10">
                        <Icon className="size-4 sm:size-5" aria-hidden="true" />
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="mb-1 hidden text-xs font-semibold text-blue-700 sm:block">{phase}</p>
                      <h2 className="text-base font-bold text-slate-900 sm:text-lg">{title}</h2>
                      <ul className="mt-3 space-y-2">
                        {tasks.map(task => (
                          <li key={task} className="flex items-start gap-2.5 text-sm leading-6 text-slate-700">
                            <span
                              aria-hidden="true"
                              className="mt-1 grid size-4.5 shrink-0 place-items-center rounded-full bg-blue-600 text-white"
                            >
                              <Check className="size-3" strokeWidth={3} />
                            </span>
                            <span>{task}</span>
                          </li>
                        ))}
                      </ul>
                      {note && (
                        <div className="mt-3.5 rounded-xl bg-blue-50/85 px-3.5 py-3">
                          <p className="text-xs font-bold text-blue-700">Lưu ý</p>
                          <p className="mt-0.5 text-xs leading-5 text-slate-700">{note}</p>
                        </div>
                      )}
                      {href && action && (
                        <Link
                          href={href}
                          className="mt-3.5 inline-flex min-h-10 items-center gap-1.5 rounded-lg text-sm font-semibold text-blue-700 hover:text-blue-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:mt-4"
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
              <p className="mt-4 rounded-lg bg-white/80 px-3 py-2.5 text-xs leading-5 text-slate-600">
                Nếu không có chỉ định CLS ở bước 3, bác sĩ sẽ chẩn đoán và kê đơn luôn (bỏ qua bước 4).
              </p>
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
