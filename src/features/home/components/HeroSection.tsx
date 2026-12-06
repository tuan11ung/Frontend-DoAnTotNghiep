import Image from 'next/image';
import Link from 'next/link';

/** Ảnh nền của hero (3200x1440, đã nới nền phía trên và hai bên; chỉ trang trí vì nội dung đã có trong chữ). */
const HERO_IMAGE = '/images/home/hero-doctor-wide.jpg';

const SYSTEM_NAME = 'MedConnect';

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden bg-hero-deep"
    >
      {/*
        Từ lg ảnh chiếm 65% bên phải. Ảnh rất rộng nên khi khung hẹp hơn chỉ bị cắt phần
        nền hai bên; vị trí dọc 0% giữ mép trên nên không bao giờ cắt mất đầu.
      */}
      <div aria-hidden="true" className="absolute inset-y-0 right-0 -z-20 w-full lg:w-[65%]">
        <Image
          src={HERO_IMAGE}
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 90vw, 1400px"
          className="object-cover object-[72%_0%] lg:object-[55%_0%] xl:object-[75%_0%] 2xl:object-[90%_0%]"
        />
      </div>
      {/* Lớp phủ navy để chữ trắng luôn đọc được: dọc trên mobile, ngang từ lg. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-b from-hero-deep via-hero-deep/85 to-hero-deep/55 lg:bg-linear-to-r lg:from-hero-deep lg:from-38% lg:via-hero-deep/45 lg:via-58% lg:to-transparent"
      />

      {/* pb lớn để ô tìm kiếm (QuickSearchBar, kéo lên 48px) không đè lên chữ. */}
      <div className="mx-auto max-w-7xl px-4 pt-14 pb-28 sm:px-6 lg:px-8 lg:pt-24 lg:pb-36">
        <p className="text-base font-semibold text-brand-300">Đặt lịch khám bệnh trực tuyến</p>
        <h1
          id="hero-title"
          className="mt-2 text-[clamp(3.25rem,10vw,7.5rem)] leading-[0.9] font-extrabold tracking-[-0.045em] text-white"
        >
          {SYSTEM_NAME}
        </h1>
        <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-brand-100">
          Tìm bệnh viện, chọn chuyên khoa và khung giờ còn trống, nhận phiếu khám trước khi đến.
          Có hỗ trợ đặt khám dùng thẻ BHYT.
        </p>
        <Link
          href="/booking"
          className="mt-9 inline-flex rounded-lg bg-brand-700 px-7 py-3.5 text-base font-bold text-white transition-colors hover:bg-brand-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          Đặt lịch khám
        </Link>
      </div>
    </section>
  );
}
