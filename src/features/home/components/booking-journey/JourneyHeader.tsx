// Tạm ẩn link tới trang hướng dẫn; trang /guides/quy-trinh-dat-kham vẫn còn.
// Bật lại: thêm `GuideLink` vào import này và bỏ comment hai dòng <GuideLink /> bên dưới.
import { BookNowLink } from './JourneyCtaLinks';

export function JourneyHeader() {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:mb-8 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <h2 id="home-journey-title" className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Quy trình đặt lịch và khám bệnh
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
          Chọn từng bước để xem chi tiết hành trình từ lúc đặt lịch online đến khi nhận kết quả và đơn thuốc.
        </p>
        {/* Mobile/tablet: link chữ nằm dưới mô tả */}
        {/* <GuideLink variant="text" className="mt-2.5 lg:hidden" /> */}
      </div>

      {/* Desktop: hai nút nằm bên phải tiêu đề */}
      <div className="hidden shrink-0 flex-wrap items-center gap-3 lg:flex">
        {/* <GuideLink variant="outline" /> */}
        <BookNowLink />
      </div>
    </div>
  );
}
