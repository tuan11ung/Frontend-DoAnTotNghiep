/**
 * Thang chữ dùng chung cho trang công khai và phân hệ bệnh nhân (giống hằng số static final trong Java).
 * Đã áp dụng cho trang chủ, PublicHeader, PublicFooter, đăng nhập và hồ sơ cá nhân; các trang bệnh nhân khác chuyển dần từng trang.
 * Chỉ 4 mức đậm: 800 (tên hệ thống ở hero, logo), 700 (tiêu đề section, tiêu đề card chi tiết, nút),
 * 600 (tiêu đề nhỏ, tên thẻ, nhãn nhấn, menu, chú thích), 500 (mọi chữ thường).
 * Màu chữ trên nền sáng: ink (tiêu đề), ink-muted (chữ phụ), primary (link, nhãn nhấn).
 * Màu chữ trên nền tối (navy, ảnh): white (tiêu đề), white/85 (chữ phụ).
 * Không dùng cỡ chữ nhỏ hơn 12px (text-xs).
 */

/** Tiêu đề trang (h1), mỗi trang một dòng; cùng cỡ với tiêu đề section để chỉnh riêng sau này. */
export const PAGE_TITLE = 'text-2xl leading-tight font-bold tracking-tight text-ink sm:text-3xl';

/** Tiêu đề trang (h1) trên dải header navy (PageHeader). */
export const PAGE_TITLE_ON_DARK = 'text-2xl leading-tight font-bold tracking-tight text-white sm:text-3xl';

/** Tiêu đề section (h2) trên nền sáng. */
export const SECTION_TITLE = 'text-2xl leading-tight font-bold tracking-tight text-ink sm:text-3xl';

/** Đoạn mô tả ngay dưới tiêu đề section. */
export const SECTION_LEAD = 'text-base leading-relaxed font-medium text-ink-muted';

/** Tiêu đề trong card/panel chi tiết (chuyên khoa, bước quy trình, bài viết). */
export const DETAIL_TITLE = 'text-xl leading-snug font-bold text-ink';

/** Tiêu đề nhỏ (h3) của từng mục trong danh sách. */
export const ITEM_TITLE = 'text-base leading-snug font-semibold text-ink';

/*
 * Thang 5 cấp cho trang ứng dụng (hồ sơ, lịch hẹn, kết quả, thanh toán...), mỗi cấp khác cấp cha
 * ít nhất về cỡ chữ, không chỉ về độ đậm:
 *   C1 PAGE_TITLE 24/30px 700 > C2 PANEL_TITLE 20px 700 > C3 GROUP_TITLE 18px 600
 *   > C4 DATA_LABEL 16px muted / DATA_VALUE 16px > C5 FIELD_HINT, CAPTION 12px muted.
 * C4 theo kiểu modal "Chi tiết lịch hẹn" của lễ tân: nhãn và giá trị cùng cỡ, nằm cùng một dòng, chỉ khác màu.
 * Đường kẻ chỉ dùng cho ranh giới giữa các panel; trong panel, các nhóm tách nhau bằng khoảng trống 32px (space-y-8).
 */

/** C2: tiêu đề panel/section (h2) trong trang ứng dụng, ví dụ "Thông tin cá nhân", "Mật khẩu". */
export const PANEL_TITLE = 'text-xl leading-snug font-bold text-ink';

/** Một câu mô tả ngay dưới PANEL_TITLE. */
export const PANEL_LEAD = 'text-sm leading-relaxed font-medium text-ink-muted';

/** C3: tiêu đề nhóm trường trong panel (h3), ví dụ "Định danh", "Dị ứng". Lớn hơn DATA_VALUE (16px) một bậc. */
export const GROUP_TITLE = 'text-lg leading-snug font-semibold text-ink';

/** Chữ thường cỡ lớn (mô tả trong panel, câu trả lời FAQ). */
export const BODY_TEXT = 'text-base leading-relaxed font-medium text-ink-muted';

/** Chữ thường cỡ nhỏ (mô tả trong card, chú thích). */
export const BODY_SMALL = 'text-sm leading-relaxed font-medium text-ink-muted';

/** Nhãn nhấn màu primary (giai đoạn, "Lưu ý"). */
export const ACCENT_LABEL = 'text-sm font-semibold text-primary';

/** Chú thích cỡ nhỏ nhất (nhãn thẻ, tên bài trong thẻ thu nhỏ, ngày). */
export const CAPTION = 'text-xs leading-4 font-semibold text-ink-muted';

/** Nhãn của field trong form. */
export const FIELD_LABEL = 'text-sm font-semibold text-ink';

/** Chữ trong ô nhập (ghép cùng class khung ô của từng form). Placeholder dùng ink-muted. */
export const FIELD_TEXT = 'text-sm font-medium text-ink placeholder:text-ink-muted';

/** Viền và vòng focus của ô nhập. */
export const FIELD_FOCUS = 'focus:border-primary focus:ring-tint-border';

/** Nhãn của một trường dữ liệu đang hiển thị (dt); cùng cỡ với DATA_VALUE, phân biệt bằng màu. */
export const DATA_LABEL = 'text-base font-medium text-ink-muted';

/** Một dòng nhãn bên trái, giá trị bên phải (giống modal "Chi tiết lịch hẹn"). */
export const DATA_ROW = 'grid min-w-0 grid-cols-[8.5rem_minmax(0,1fr)] items-baseline gap-3';

/** Con số cần thấy ngay: số thứ tự khám. */
export const DATA_HIGHLIGHT = 'text-4xl leading-none font-extrabold tabular-nums text-primary';

/** Giá trị của trường dữ liệu đang hiển thị (dd). */
export const DATA_VALUE = 'text-base font-medium text-ink';

/** Cỡ chữ ô nhập: 16px trên mobile để iOS không tự zoom, 14px từ sm. */
export const FIELD_INPUT_SIZE = 'text-base sm:text-sm';

/** Gợi ý ngắn dưới field. */
export const FIELD_HINT = 'text-xs leading-relaxed font-medium text-ink-muted';

/** Tiêu đề section trên nền navy (CTA cuối trang). */
export const SECTION_TITLE_ON_DARK = 'text-2xl leading-tight font-bold tracking-tight text-white sm:text-3xl';

/** Đoạn mô tả trên nền navy hoặc ảnh tối. */
export const LEAD_ON_DARK = 'text-base leading-relaxed font-medium text-white/85';

/** Tiêu đề cột trong footer (nền navy). */
export const FOOTER_COLUMN_TITLE = 'text-base leading-snug font-semibold text-white';

/** Tên hệ thống ở logo header và footer; màu đặt riêng theo nền. */
export const LOGO_WORDMARK = 'text-lg leading-none font-extrabold tracking-tight sm:text-2xl';

/** Nút trắng chữ navy trên nền navy - giống nút "Đặt lịch khám" ở hero. */
export const BUTTON_ON_NAVY =
  'inline-flex rounded-lg bg-white px-7 py-3.5 text-base font-bold text-navy transition-colors hover:bg-tint-border active:bg-tint-border focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white';

/**
 * Token họ màu nhấn teal/mint. Hiện CHƯA dùng ở đâu - giữ lại để thử nghiệm sau.
 * Viết đủ chuỗi class (không ghép chuỗi) để Tailwind nhận ra khi build.
 */
/** Chữ/icon teal: 5.25:1 trên trắng, 4.78:1 trên nền mint. */
export const ACCENT_TEXT = 'text-brand-teal';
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

/** Nút viền navy trên nền sáng (Hủy, Thử lại, Xem tất cả). */
export const BUTTON_OUTLINE =
  'inline-flex items-center justify-center rounded-lg border border-navy bg-white px-5 py-3 text-sm font-bold text-navy transition-colors hover:bg-tint active:bg-tint disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy';

/** Nút chính navy đặc trên nền sáng. */
export const BUTTON_PRIMARY =
  'inline-flex items-center justify-center rounded-lg bg-navy px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-primary-pressed active:bg-primary-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy';

/** Nút xác nhận xóa (nền rose đặc, chữ trắng 700). */
export const BUTTON_DANGER =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-rose-700 active:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600';
