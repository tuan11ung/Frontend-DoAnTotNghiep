import Link from 'next/link';
import { ArrowRight, ClipboardList } from 'lucide-react';
import { BOOKING_JOURNEY_STEPS } from '../data/booking-journey';

export function HomeBookingJourneySection() {
  return (
    <section
      id="home-journey"
      aria-labelledby="home-journey-title"
      className="scroll-mt-24 border-y border-blue-100/80 bg-gradient-to-b from-blue-50/70 via-slate-50/80 to-white py-12 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-2 flex items-center gap-2 text-xs font-bold tracking-wider text-blue-700 uppercase">
              <ClipboardList className="size-4" aria-hidden="true" />
              Hành trình khám bệnh
            </p>
            <h2 id="home-journey-title" className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Quy trình đặt khám – khám bệnh 8 bước
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
              Theo dõi trọn vẹn từng bước từ lúc đặt lịch online, check-in tại quầy, vào hàng chờ đến khi nhận kết quả và đơn thuốc.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <Link
              href="/guides/quy-trinh-dat-kham"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-blue-200 bg-white px-4 py-2.5 text-sm font-bold text-blue-700 shadow-xs transition-colors hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              Xem hướng dẫn chi tiết
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/booking"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              Đặt lịch ngay
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BOOKING_JOURNEY_STEPS.map(({ stepNumber, title, shortSummary, icon: Icon }) => (
            <li
              key={stepNumber}
              className="group flex flex-col rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:border-blue-200 hover:shadow-md"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-1 text-xs font-extrabold tracking-wide text-blue-700 tabular-nums ring-1 ring-blue-100">
                  Bước {String(stepNumber).padStart(2, '0')}
                </span>
                <span
                  aria-hidden="true"
                  className="grid size-9 shrink-0 place-items-center rounded-xl bg-slate-50 text-blue-600 ring-1 ring-slate-100 transition-colors group-hover:bg-blue-50"
                >
                  <Icon className="size-4" />
                </span>
              </div>
              <h3 className="text-sm leading-snug font-extrabold text-slate-900">{title}</h3>
              <p className="mt-2 flex-1 text-xs leading-relaxed text-slate-600">{shortSummary}</p>
            </li>
          ))}
        </ol>

        <p className="mt-5 text-center text-xs leading-relaxed text-slate-500">
          Lưu ý: Nếu bác sĩ không chỉ định xét nghiệm hoặc dịch vụ cận lâm sàng ở bước 4, bạn sẽ được kết luận và kê đơn hoàn tất ngay ở bước 7–8.
        </p>
      </div>
    </section>
  );
}
