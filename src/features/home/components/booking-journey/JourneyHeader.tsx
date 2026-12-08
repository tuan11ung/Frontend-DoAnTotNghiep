import { BookNowLink } from './JourneyCtaLinks';
import { SECTION_LEAD, SECTION_TITLE } from '@/src/shared/styles/public-typography';

export function JourneyHeader() {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:mb-8 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <h2 id="home-journey-title" className={SECTION_TITLE}>
          Quy trình đặt lịch và khám bệnh
        </h2>
        <p className={`mt-3 max-w-2xl ${SECTION_LEAD}`}>
          Chọn từng bước để xem chi tiết hành trình từ lúc đặt lịch online đến khi nhận kết quả và đơn thuốc.
        </p>
      </div>

      {/* Desktop: nút đặt lịch nằm bên phải tiêu đề */}
      <div className="hidden shrink-0 flex-wrap items-center gap-3 lg:flex">
        <BookNowLink />
      </div>
    </div>
  );
}
