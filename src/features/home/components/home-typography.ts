/**
 * Thang chữ dùng chung cho các section trang chủ (giống hằng số static final trong Java).
 * Chỉ 4 mức đậm: 800 (tên hệ thống ở hero), 700 (tiêu đề section, tiêu đề card chi tiết, nút),
 * 600 (tiêu đề nhỏ, tên thẻ, nhãn nhấn), 500 (mọi chữ thường) - đồng bộ với bảng của lễ tân.
 * Chữ phụ dùng slate-600 thay cho ink-muted để đủ đậm trên nền trắng và nền tint.
 */

/** Tiêu đề section (h2) trên nền sáng. */
export const SECTION_TITLE = 'text-2xl leading-tight font-bold tracking-tight text-ink sm:text-3xl';

/** Đoạn mô tả ngay dưới tiêu đề section. */
export const SECTION_LEAD = 'text-base leading-relaxed font-medium text-slate-600';

/** Tiêu đề trong card/panel chi tiết (chuyên khoa, bước quy trình, bài viết). */
export const DETAIL_TITLE = 'text-xl leading-snug font-bold text-ink';

/** Tiêu đề nhỏ (h3) của từng mục trong danh sách. */
export const ITEM_TITLE = 'text-base leading-snug font-semibold text-ink';

/** Chữ thường cỡ lớn (mô tả trong panel, câu trả lời FAQ). */
export const BODY_TEXT = 'text-base leading-relaxed font-medium text-slate-600';

/** Chữ thường cỡ nhỏ (mô tả trong card, chú thích). */
export const BODY_SMALL = 'text-sm leading-relaxed font-medium text-slate-600';

/** Nhãn nhấn màu primary (giai đoạn, "Lưu ý"). */
export const ACCENT_LABEL = 'text-sm font-semibold text-primary';

/** Nút trắng chữ navy trên nền navy - giống nút "Đặt lịch khám" ở hero. */
export const BUTTON_ON_NAVY =
  'inline-flex rounded-lg bg-white px-7 py-3.5 text-base font-bold text-navy transition-colors hover:bg-tint-border active:bg-tint-border focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white';

/**
 * Token họ màu nhấn teal/mint. Hiện CHƯA dùng ở đâu - giữ lại để thử nghiệm sau.
 * Viết đủ chuỗi class (không ghép chuỗi) để Tailwind nhận ra khi build.
 */
/** Chữ/icon teal: 5.25:1 trên trắng, 4.78:1 trên nền mint. */
export const ACCENT_TEXT = 'text-[#0f7a67]';
/** Chữ teal đậm cho chữ nằm trên nền mint (thẻ đang chọn). */
export const ACCENT_TEXT_STRONG = 'text-[#0b6152]';
/** Nền teal đặc (số bước đang chọn, thanh tiến trình). */
export const ACCENT_BG = 'bg-[#0f7a67]';
/** Nền mint nhạt lấy từ bảng màu (ô icon, thẻ đang chọn). */
export const ACCENT_SOFT_BG = 'bg-[#e2fcd6]';

/**
 * Nút màu nhấn teal (#0f7a67, chữ trắng 5.25:1). Hiện CHƯA dùng ở đâu - giữ lại làm token
 * để thử nghiệm sau; các nút chính trên nền sáng đang dùng BUTTON_PRIMARY (navy).
 */
export const BUTTON_ACCENT =
  'inline-flex items-center justify-center rounded-lg bg-[#0f7a67] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#0b6152] active:bg-[#0b6152] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f7a67]';

/** Nút chính navy đặc trên nền sáng. */
export const BUTTON_PRIMARY =
  'inline-flex items-center justify-center rounded-lg bg-navy px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-primary-pressed active:bg-primary-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy';
