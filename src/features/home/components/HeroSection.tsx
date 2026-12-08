'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';

/** Ảnh nền của hero (3200x1440, đã nới nền phía trên và hai bên; chỉ trang trí vì nội dung đã có trong chữ). */
const HERO_IMAGE = '/images/home/hero-doctor-wide.jpg';

const SYSTEM_NAME = 'MedConnect';
const DEFAULT_BOOKING_BUTTON_COLOR = '#ffffff';

export function HeroSection() {
  // Giống một biến boolean trong class Java; đổi giá trị thì React vẽ lại giao diện.
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const [bookingButtonColor, setBookingButtonColor] = useState(DEFAULT_BOOKING_BUTTON_COLOR);

  // Ảnh chỉ hiện dần sau khi tải xong, để mạng chậm cũng không bị bật ra đột ngột.
  let imageVisibility = 'opacity-0';
  if (isImageLoaded) {
    imageVisibility = 'opacity-100';
  }

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden bg-navy"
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
          onLoad={() => setIsImageLoaded(true)}
          className={`object-cover object-[72%_0%] transition-opacity duration-1000 motion-reduce:transition-none lg:object-[55%_0%] xl:object-[75%_0%] 2xl:object-[90%_0%] ${imageVisibility}`}
        />
      </div>
      {/* Lớp phủ navy để chữ trắng luôn đọc được: dọc trên mobile, ngang từ lg. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-b from-navy via-navy/85 to-navy/55 lg:bg-linear-to-r lg:from-navy lg:from-38% lg:via-navy/45 lg:via-58% lg:to-transparent"
      />

      {/* pb lớn để ô tìm kiếm (QuickSearchBar, kéo lên 48px) không đè lên chữ. */}
      <div className="mx-auto max-w-7xl px-4 pt-14 pb-28 sm:px-6 lg:px-8 lg:pt-24 lg:pb-36">
        <p className="hero-fade-in text-base font-semibold text-tint-border">Đặt lịch khám bệnh trực tuyến</p>
        <h1
          id="hero-title"
          style={{ animationDelay: '80ms' }}
          className="hero-fade-in mt-2 text-[clamp(2rem,5vw,4rem)] leading-[0.9] font-extrabold tracking-[-0.045em] text-white"
        >
          {SYSTEM_NAME}
        </h1>
        <p style={{ animationDelay: '160ms' }} className="hero-fade-in mt-6 max-w-[34rem] text-lg leading-relaxed font-medium text-white/85">
          MedConnect là nền tảng kết nối người bệnh với bệnh viện, giúp việc tiếp cận dịch vụ y tế và quản lý lịch khám trở nên thuận tiện hơn.
        </p>
        <Link
          href="/booking"
          style={{ animationDelay: '240ms' }}
          className="hero-fade-in mt-9 inline-flex rounded-lg bg-white px-7 py-3.5 text-base font-bold text-navy transition-colors hover:bg-tint-border active:bg-tint-border focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          Đặt lịch khám
        </Link>
      </div>
    </section>
  );
}
