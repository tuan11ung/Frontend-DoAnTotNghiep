Global rule:
- ưu tiên sử dụng các component đã có: Modal, Dropdown, Searchbar, ToastMessage, Pagination, ScrollableTable...
- không thêm button Làm mới thông tin (để refresh trang) nếu không được chỉ định trong prompt
- Chỉ phân hệ bệnh nhân (/patient) mới làm giao diện mobile và desktop, các phân hệ còn lại thì chỉ làm desktop

Modal.tsx
- không tạo card cho các nhóm thông tin trong Modal.tsx
- khi gặp giao diện có sử dụng diaglog, kiểm tra xem dialog đó đã dùng component Modal.tsx chưa, chưa thì dùng

DetailModal.tsx
DetailModal quản lý khung modal, header, badge và nút đóng, dùng lại Modal.tsx.
DetailInformationSection quản lý tiêu đề nhóm, giãn dòng, nhãn màu nhạt và giá trị thiếu hiển thị “Chưa cập nhật” cùng mức nhạt.

Styling trang công khai và phân hệ bệnh nhân (chuẩn từ HomePage, PublicHeader, PublicFooter)
- Nguồn chuẩn: thang chữ ở src/shared/styles/public-typography.ts, token màu ở khối @theme "Bảng màu mới" trong src/styles/globals.css.
- Đã áp dụng: HomePage, PublicHeader, PublicFooter, trang đăng nhập (/patient/login), trang hồ sơ (/patient/profile, gồm UnderlineTabs và phần Hồ sơ gia đình dùng chung). Các trang bệnh nhân khác chuyển dần từng trang, chỉ làm khi được yêu cầu đúng trang đó; không sửa hàng loạt.
- Không áp các quy tắc này cho lễ tân, admin, bác sĩ, kỹ thuật viên (các phân hệ đó dùng record-typography.css / admin-typography.css).

Màu (chỉ dùng token, không dùng blue-*, brand-*, medblue-* hay mã hex viết tay)
- ink #0f1a33: tiêu đề, chữ chính trên nền sáng.
- ink-muted #475569: mọi chữ phụ trên nền sáng (thay slate-600, slate-700, slate-500). Đủ tương phản trên trắng, tint và tint-border.
- primary #1b5a8a: link, nhãn nhấn, tab/chip đang chọn, viền focus. primary-pressed #0f4a77: hover/active của primary và navy.
- navy #013a65: nút chính đặc, nền footer, lớp phủ hero, band CTA.
- tint #edf4f9: nền section xen kẽ, nền nút phụ. tint-border #d3e4f0: viền card, chip, nền ô icon.
- brand-teal #0f7a67 / brand-teal-on-dark #4cc4ab: chỉ cho chữ "Connect" ở logo (nền sáng / nền navy).
- cta, cta-pressed, danger #d92332: đã khai báo, chưa dùng; chỉ dùng cho lỗi, cảnh báo hoặc khi được chỉ định.
- Trên nền tối (navy, ảnh): chỉ 2 mức chữ là white (tiêu đề) và white/85 (chữ phụ). Đường kẻ trên nền navy dùng white/15.
- Viền, nền trung tính (slate-50, slate-100, slate-200) vẫn dùng slate.

Độ đậm (chỉ 4 mức)
- 800 font-extrabold: tên hệ thống ở hero và logo, không dùng chỗ khác.
- 700 font-bold: tiêu đề section, tiêu đề card chi tiết, nút.
- 600 font-semibold: tiêu đề mục, menu, nhãn nhấn, chú thích, tab/chip.
- 500 font-medium: mọi chữ thường. Không dùng font-normal hay font-black.

Cỡ chữ (dùng hằng số, không viết lại chuỗi class)
- LOGO_WORDMARK: 18px, từ sm lên 24px, 800.
- SECTION_TITLE (h2): 24px, từ sm lên 30px, 700, ink. Trên nền navy dùng SECTION_TITLE_ON_DARK.
- DETAIL_TITLE (h3 card chi tiết): 20px, 700, ink.
- ITEM_TITLE (h4 mục trong danh sách): 16px, 600, ink. Tiêu đề cột footer dùng FOOTER_COLUMN_TITLE (16px, 600, white).
- SECTION_LEAD, BODY_TEXT: 16px leading-relaxed, 500, ink-muted. Trên nền tối dùng LEAD_ON_DARK.
- BODY_SMALL: 14px leading-relaxed, 500, ink-muted (mô tả trong card, link footer).
- ACCENT_LABEL: 14px, 600, primary (giai đoạn, "Lưu ý", link "Xem thêm").
- CAPTION: 12px leading-4, 600, ink-muted (nhãn thẻ, ngày, tên bài trong thẻ thu nhỏ).
- Nút: 14px 700 (BUTTON_PRIMARY, nút viền navy); nút lớn ở hero/CTA 16px 700 (BUTTON_ON_NAVY).
- Menu header: 14px 600 navy.
- PAGE_TITLE (h1, mỗi trang một dòng, ví dụ "Hồ sơ cá nhân"): cùng cỡ SECTION_TITLE, 700, ink.
- Tab (UnderlineTabs): 14px 600; đang chọn primary + gạch chân primary, chưa chọn ink-muted, hover ink.
- Tiêu đề trong card/modal (tên người, "Đăng nhập", tiêu đề dialog): DETAIL_TITLE 20px 700, không đổi cỡ theo breakpoint.

Phân cấp thông tin trong trang ứng dụng (trừ HomePage, nơi dùng SECTION_TITLE/SECTION_LEAD)
- 5 cấp, mỗi cấp khác cấp cha ít nhất ở cỡ chữ (không chỉ độ đậm):
  C1 PAGE_TITLE (h1) 24/30px 700 > C2 PANEL_TITLE (h2) 20px 700, dưới là PANEL_LEAD 14px muted
  > C3 GROUP_TITLE (h3) 18px 600 > C4 DATA_LABEL 14px muted / DATA_VALUE 16px ink > C5 FIELD_HINT, CAPTION 12px muted.
- Thẻ heading theo cấu trúc: một h1 mỗi trang; mỗi panel một h2 qua PanelHeader (src/shared/components/PanelHeader.tsx); nhóm trong panel là h3 qua DataGroup hoặc GROUP_TITLE.
- Tiêu đề thẻ trong danh sách (tên người thân, tên dị ứng) giữ ITEM_TITLE 16px 600, vì đã có khung thẻ tách và chữ phụ muted bên dưới.
- Không dùng màu primary cho tiêu đề nhóm: primary đang mang nghĩa link, nhãn, badge.
- Đường kẻ chỉ ở ranh giới panel (divide-y, border-t giữa các panel). Trong panel, các nhóm cách nhau 32px (space-y-8), các trường trong nhóm cách 16px (gap-y-4).
- Thẻ tóm tắt ở cột bên (tên bệnh nhân): GROUP_TITLE, không ngang hàng tiêu đề panel.

Form
- FIELD_LABEL: 14px 600 ink. FIELD_HINT: 12px 500 ink-muted.
- FIELD_INPUT_SIZE: cỡ chữ mọi ô nhập, 16px trên mobile, 14px từ sm.
- Dữ liệu chỉ đọc (dt/dd): DATA_LABEL 14px 500 ink-muted, DATA_VALUE 16px 500 ink. Không dùng 12px cho nhãn hay nội dung y tế.
- Chữ trong ô nhập: 500 ink (FIELD_TEXT), placeholder và icon trong ô: ink-muted. Ô nhập trong dialog dùng 16px trên mobile (tránh iOS tự zoom), 14px từ sm.
- Focus ô nhập: viền primary, vòng tint-border (FIELD_FOCUS). Checkbox: accent-primary.
- Lỗi, dấu * bắt buộc, nút xóa: giữ màu rose như hiện tại. Thông báo thành công (emerald), cảnh báo (amber): giữ Tailwind.

Nút
- Nút xóa xác nhận: BUTTON_DANGER (rose-600, chữ trắng 700), chỉ đặt trong Modal xác nhận.
- Nút đặc (Đăng nhập, Lưu thay đổi, Thêm...): nền navy, chữ trắng 700, hover/active primary-pressed, focus outline navy (BUTTON_PRIMARY).
- Nút phụ (Hủy, Thử lại, Xem tất cả): nền trắng, viền navy, chữ navy 700, hover tint (BUTTON_OUTLINE).
- Giữ nguyên chiều cao, padding, bo góc của nút trên từng trang.
- Chữ không ghi font-* thì thêm font-medium (500); không để mặc định 400.
- Không dùng cỡ nhỏ hơn 12px (text-[9px], text-[10px], text-[11px]). Không đổi cỡ theo breakpoint (text-xs sm:text-sm) cho cùng một vai trò, trừ SECTION_TITLE và logo.

Cách áp cho một trang bệnh nhân mới
1. Chỉ làm đúng trang được yêu cầu. Liệt kê các class chữ/màu đang có: grep text-*, font-*, bg-*, border-* và mã #hex trong thư mục feature của trang.
2. Gán mỗi chỗ vào một vai trò ở bảng trên, rồi thay bằng hằng số import từ '@/src/shared/styles/public-typography'. Thiếu vai trò thì thêm hằng số mới vào file đó (có comment), không viết chuỗi class riêng trong component.
3. Đổi màu: blue-600/700, brand-700, medblue-* → primary hoặc navy theo vai trò (nút đặc → navy, link/nhãn/tab chọn → primary, hover → primary-pressed); blue-50/brand-50 → tint; blue-100/200 viền → tint-border; slate-500/600/700 cho chữ → ink-muted; slate-900 cho chữ → ink; mã hex → token.
4. Không đổi bố cục, khoảng cách, bo góc trong lượt chuẩn hóa chữ/màu.
   Trang trí riêng (gradient nền, thanh gradient): nền đổi sang tint, bỏ thanh gradient. Icon trạng thái màu xanh lá (khiên bảo mật) giữ nguyên.
   Component dùng chung (UnderlineTabs, FamilyProfilesPanel...) sửa thì báo trước, vì các trang dùng chung sẽ đổi theo.
5. Kiểm tra: ESLint, next build, xem trang ở 375px và 1280px; chữ phụ trên nền tint-border vẫn đọc được; focus ring vẫn hiện.
6. Khi trang cuối cùng chuyển xong mới xóa token cũ (medblue-*, brand-*, meddark) trong globals.css.
