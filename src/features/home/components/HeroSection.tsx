'use client';

import Image from 'next/image';
import Link from 'next/link';

/**
 * Đường dẫn ảnh bác sĩ (PNG nền trong suốt, khuyên dùng khoảng 900x1100px).
 * Để chuỗi rỗng khi chưa có ảnh: banner sẽ hiện khung chờ thay vì ảnh lỗi.
 * Ví dụ sau khi thêm file: '/images/home/hero-doctor.png'.
 */
const HERO_DOCTOR_IMAGE = '/images/home/hero-doctor.jpg';

const SYSTEM_NAME = 'MedConnect';

export function HeroSection() {
  let doctorVisual: React.ReactNode;
  if (HERO_DOCTOR_IMAGE.length > 0) {
    doctorVisual = (
      <Image
        src={HERO_DOCTOR_IMAGE}
        alt="Bác sĩ mỉm cười"
        width={900}
        height={1100}
        priority
        className="h-full max-h-[560px] w-auto object-contain object-bottom"
      />
    );
  } else {
    // Khung chờ: chỉ trang trí nên ẩn khỏi trình đọc màn hình.
    doctorVisual = (
      <div aria-hidden="true" className="flex h-[420px] w-[320px] items-end justify-center rounded-t-[160px] bg-white/70 pb-6 text-sm font-semibold text-ink-muted lg:h-[500px] lg:w-[380px]">
        Ảnh bác sĩ
      </div>
    );
  }

  return (
    <section
      aria-labelledby="hero-title"
      className="relative overflow-hidden bg-linear-to-b from-hero-from to-hero-to"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-end gap-6 px-4 pt-14 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:px-8 lg:pt-20">
        <div className="pb-24 lg:pb-32">
          <p className="text-base font-semibold text-brand-800">Đặt lịch khám bệnh trực tuyến</p>
          <h1
            id="hero-title"
            className="mt-2 text-[clamp(3.25rem,10vw,7.5rem)] leading-[0.9] font-extrabold tracking-[-0.045em] text-ink"
          >
            {SYSTEM_NAME}
          </h1>
          <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-ink-muted">
            Tìm bệnh viện, chọn chuyên khoa và khung giờ còn trống, nhận phiếu khám trước khi đến.
            Có hỗ trợ đặt khám dùng thẻ BHYT.
          </p>
          <Link
            href="/booking"
            className="mt-9 inline-flex rounded-lg bg-brand-700 px-7 py-3.5 text-base font-bold text-white transition-colors hover:bg-brand-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-700"
          >
            Đặt lịch khám
          </Link>
        </div>

        <div className="hidden justify-center sm:flex lg:justify-end">{doctorVisual}</div>
      </div>
    </section>
  );
}
