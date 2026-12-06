import Link from 'next/link';

export function HomeFinalCta() {
  return (
    <section aria-labelledby="final-cta-title" className="bg-brand-700">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-center lg:px-8">
        <div>
          <h2 id="final-cta-title" className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Sẵn sàng đặt lịch khám?
          </h2>
          <p className="mt-2 text-base text-white/80">Chọn bệnh viện và khung giờ phù hợp chỉ trong vài bước.</p>
        </div>
        <Link
          href="/booking"
          className="shrink-0 rounded-lg bg-white px-7 py-3.5 text-base font-bold text-brand-700 transition-colors hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          Đặt lịch khám
        </Link>
      </div>
    </section>
  );
}
