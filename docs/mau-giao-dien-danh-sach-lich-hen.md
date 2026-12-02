# Mẫu giao diện danh sách lịch hẹn

Tài liệu quy định mẫu giao diện danh sách dựa trên màn **Danh sách lịch hẹn** của phân hệ lễ tân. Đây là tiêu chí cần áp dụng khi chuẩn hóa các màn danh sách trong phạm vi bên dưới; không phải xác nhận mọi màn hiện có đã đáp ứng đầy đủ.

## 1. Phạm vi chỉnh sửa bắt buộc

- **Chỉ được chỉnh sửa giao diện thuộc bốn phân hệ: lễ tân, admin bệnh viện, superadmin và bệnh nhân.**
- Không mở rộng thay đổi sang giao diện bác sĩ, trưởng khoa, kỹ thuật viên, dược sĩ hoặc các phân hệ khác.
- Dashboard tổng quan không thuộc đợt chuẩn hóa bố cục danh sách. Riêng quy định bỏ nút **Làm mới** vẫn áp dụng cho toàn bộ admin bệnh viện và superadmin, gồm dashboard tổng quan.
- Chỉ điều chỉnh cách trình bày và tương tác giao diện theo tài liệu này. Giữ nguyên enum, quyền thao tác, quy tắc nghiệp vụ, cấu trúc và dữ liệu API.
- Khi sửa shared component, phải kiểm tra các nơi sử dụng. Nếu thay đổi ảnh hưởng giao diện ngoài phạm vi được phép, bổ sung tùy chọn tường minh và chỉ bật tại các màn trong phạm vi; không thay đổi mặc định gây ảnh hưởng ngoài phạm vi.

## 2. Header, tìm kiếm và bộ lọc

- Tiêu đề, ô tìm kiếm và dropdown nằm trong **cùng một khối header dùng flexbox**.
- Không có đường phân cách, nền toolbar riêng hoặc khoảng trống lớn giữa tiêu đề và nhóm tìm kiếm/bộ lọc.
- Giữ khoảng cách gọn: khoảng 12 px giữa các hàng trong header, khoảng 8 px giữa các control. Cho phép xuống dòng khi thiếu chiều ngang.
- **Chỉ giao diện bệnh nhân bắt buộc tối ưu và kiểm tra mobile. Lễ tân, admin bệnh viện và superadmin tập trung bố cục desktop, không yêu cầu triển khai giao diện mobile riêng.**
- Có thể giữ đường phân cách giữa toàn bộ header và bảng dữ liệu.
- Với `AdminListPanel`, truyền nhóm bộ lọc qua `headerContent`. Không đặt toolbar thành một khối riêng bên dưới header.
- Với toolbar đặt trong header, bỏ border, nền và padding riêng; ví dụ `className="min-w-0 basis-full border-0 bg-transparent p-0 sm:px-0"` kết hợp `compact`.
- Chiều cao ô tìm kiếm và dropdown thống nhất 44 px; đồng nhất font, border và bo góc theo component chung.
- Hover làm viền rõ hơn, chẳng hạn `border-slate-300` chuyển sang `border-slate-400`. Focus bàn phím phải hiển thị rõ; control bị vô hiệu hóa không có phản hồi như control đang hoạt động.

## 3. Tìm kiếm tự động

- **Bắt buộc dùng `src/shared/components/AutoSearchBar.tsx` cho ô tìm kiếm danh sách.**
- **Không có nút “Tìm kiếm”** hoặc nút icon thay thế để gửi tìm kiếm. Tìm kiếm chạy khi người dùng nhập, với debounce mặc định 300 ms của component.
- Không tự viết lại debounce hoặc chỉ dùng `SearchBarInput` để thay thế hành vi tìm kiếm tự động.
- Giữ xử lý nhập tiếng Việt/IME và phím Enter của component.
- Khi từ khóa hoặc bộ lọc thay đổi, quay về trang đầu. Giữ page size đã cấu hình và cách ánh xạ bộ lọc vào API.

## 4. Dropdown dùng chung

- Bắt buộc tái sử dụng dropdown hiện có; không tự tạo dropdown riêng ở từng trang.
- Dùng `admin-table/AdminListFilter.tsx` cho bộ lọc danh sách admin/lễ tân.
- Dùng `DropdownMenu.tsx`, `SearchableDropdown.tsx` hoặc `FormSelect.tsx` theo nhu cầu lựa chọn và biểu mẫu. `FormSelect` tái sử dụng `DropdownMenu` và `DropdownOption`, đồng thời giữ giá trị và validation của form.
- Giữ label dễ hiểu, trạng thái đã chọn và trạng thái disabled. Dropdown phải dùng được bằng bàn phím, đóng bằng Escape và trả focus về nút mở.
- Không để nội dung dropdown gây tràn chiều ngang trang hoặc bị che bởi vùng bảng.

## 5. Bảng và mở chi tiết dòng

- Bấm vào bất kỳ ô dữ liệu hoặc vùng trống nào trên dòng bản ghi đều mở chi tiết của bản ghi đó.
- Dùng `admin-table/AdminDetailRow.tsx` cho các dòng cần hành vi này. Tái sử dụng màn/dialog chi tiết hiện có qua `onOpen`, hoặc dùng `fields`/`loadFields` khi phù hợp.
- Dòng có thể nhận focus và mở bằng Enter/Space; trạng thái hover và focus phải dễ nhận biết.
- Các nút, link, checkbox và control nằm trong dòng giữ hành động riêng; thao tác chúng không đồng thời mở chi tiết dòng.
- Bấm dòng chỉ xem chi tiết, không tự thực hiện check-in, chỉnh sửa, xóa hoặc đổi trạng thái.
- Dòng loading, thông báo lỗi và trạng thái rỗng không được coi là bản ghi có thể mở chi tiết.
- Giá trị ô bị thiếu hiển thị `-`; không thay thế các giá trị hợp lệ như số `0`.
- Dùng `AdminTable.tsx` cho bảng admin/lễ tân; dùng `ScrollableTable.tsx` ở workspace khác khi cần bảng cuộn. Vùng cuộn phải có tên truy cập được.
- Giữ cột thao tác khi cuộn ngang bằng `stickyActions` nếu bảng có cột thao tác. Cuộn trong vùng bảng khi bảng vượt chiều rộng khả dụng. Với giao diện bệnh nhân, không làm tràn cả trang trên mobile.

## 6. Nút trong cột thao tác

- **Chỉ hiển thị icon**, không hiển thị chữ bên cạnh icon trong ô thao tác.
- Dùng `admin-table/AdminTableAction.tsx` để thống nhất kích thước, khoảng cách, hover, focus và tooltip.
- **Tooltip chỉ hiển thị tên hành động. Không ghép thêm tên bệnh nhân, tên bản ghi, mã, tên trường hoặc bất kỳ giá trị thông tin nào.**
- Ví dụ đúng: **Chỉnh sửa**, **Check-in**, **Xem chi tiết**, **Xóa**, **Kích hoạt**, **Tạm ngừng**.
- Ví dụ không đúng: “Chỉnh sửa Nguyễn Văn A”, “Check-in lịch AP-001”, “Xem chi tiết hóa đơn HD-001”.
- Với `AdminTableAction`, truyền `label` là tên hành động ngắn gọn vì prop này dùng cho cả tooltip và tên truy cập của nút. Không truyền label kèm thông tin bản ghi.
- Tooltip xuất hiện khi hover hoặc focus bàn phím, đóng bằng Escape và không bị cắt ở mép vùng cuộn.
- Icon trang trí phải được ẩn khỏi trình đọc màn hình; nút phải có tên truy cập được.
- Control disabled giữ trạng thái rõ ràng và không thực hiện hành động. Nếu cần giải thích lý do bị khóa, đặt giải thích ở nội dung phù hợp ngoài tooltip hành động.
- Giữ nguyên điều kiện và quyền thực hiện của từng hành động.

## 7. Component, phân trang và phản hồi

- Tái sử dụng `AdminListPanel.tsx`, `AdminListToolbar`, `AdminListFilter.tsx`, `AdminTable.tsx`, `AdminDetailRow.tsx` và `AdminTableAction.tsx` theo phạm vi phù hợp; không sao chép style riêng cho từng trang.
- Giữ layout, typography và navigation đặc trưng của từng workspace, đặc biệt giao diện bệnh nhân.
- Dùng `pagination/DataTablePagination.tsx` cho bảng có tổng số bản ghi và chọn page size; dùng `pagination/PaginationBar.tsx` cho điều hướng trước/sau đơn giản.
- Dùng `Modal.tsx` cho dialog và `ToastMessage.tsx` cho phản hồi tạm thời. Validation đặt gần trường liên quan.
- Không có nút **Làm mới** trên các trang admin bệnh viện và superadmin. Giữ cập nhật dữ liệu sau thao tác và nút **Thử lại** khi tải lỗi.

## 8. Badge trạng thái lịch hẹn

Khi màn trong phạm vi hiển thị trạng thái lịch hẹn, dùng `AppointmentStatusBadge.tsx`: nhãn lấy từ `src/shared/types/appointment.ts`, màu và kiểu pill lấy từ `StatusBadge.tsx`. Không hardcode nhãn hoặc màu tại từng trang.

| Trạng thái | Hệ màu |
| --- | --- |
| Chờ phân chuyên khoa | Amber |
| Đã đặt lịch | Blue |
| Đã check-in | Violet |
| Hoàn thành | Emerald |
| Đã hủy | Red |
| Vắng mặt | Slate |

- Badge dạng subtle: nền nhạt, chữ đậm và viền cùng hệ màu.
- Đồng nhất font size, font weight, padding, border radius và chiều cao; mẫu hiện tại dùng chiều cao 26 px, chữ 12 px semibold.
- Cùng trạng thái phải có cùng label và màu ở danh sách, chi tiết và các giao diện liên quan. Không đổi enum hoặc logic chuẩn hóa trạng thái để phục vụ thay đổi giao diện.

### 8.1. Chuẩn hóa typography & sizing (Super Admin, Admin bệnh viện, Lễ tân)

- Hệ thống typography tập trung tại `src/styles/admin-typography.css` (`@layer components`), chạy theo tỷ lệ `1:1` (gốc `16px`, không thu nhỏ bằng `zoom: 0.8` hay override CSS variable trên vùng nội dung) và cô lập các shared component dùng chung với Patient/Bác sĩ qua `.medconnect-admin-scope` + thuộc tính `data-mc-*`:
  - `Display`: `32px / 40px` (`sm+` trên banner hero), `KPI`: `28px / 34px` (`tabular-nums`), `Page title`: `24px / 32px`, `AdminListPanel / WorkSchedule title`: `20px / 28px`, `Modal title / Section`: `18px / 26px`, `Card heading / Empty state title`: `16px / 24px`, `Body / Input / Button / Nav`: `14px / 20px`, `Table header`: `13px / 18px`, `Caption / StatusBadge`: `12px / 16px`.
- Bố cục ba phân hệ dùng chung `WorkspaceLayout` (`max-w-[1500px]`, padding `px-4 py-6 sm:px-6 lg:px-8 lg:py-8 xl:px-10`), giữ `contained` cho các màn danh sách bảng, giữ mật độ ô bảng `py-3` (`0.75rem`) và chiều cao `44px` cho ô tìm kiếm/bộ lọc thanh công cụ.
- Các class `.mc-*` chỉ quản lý `font-size` và `line-height` để giữ nguyên `font-weight` (`font-extrabold`, `font-bold`, `font-semibold`, `font-medium`) và không thay đổi chữ hiển thị trên giao diện.

## 9. Kiểm tra trước khi bàn giao

- [ ] Các thay đổi giao diện chỉ nằm trong lễ tân, admin bệnh viện, superadmin và bệnh nhân; không ảnh hưởng workspace ngoài phạm vi qua shared component.
- [ ] Không chuẩn hóa lại bố cục dashboard tổng quan; admin bệnh viện và superadmin không còn nút Làm mới.
- [ ] Tiêu đề và tìm kiếm/dropdown chung header flex; không còn đường phân cách hoặc khoảng trống lớn giữa chúng.
- [ ] Dùng AutoSearchBar, không còn nút Tìm kiếm; tìm kiếm và bộ lọc đưa phân trang về trang đầu.
- [ ] Dropdown dùng component chung, có hover/focus rõ và dùng được bằng bàn phím.
- [ ] Bấm dòng hoặc Enter/Space mở đúng chi tiết; nút trong dòng hoạt động độc lập.
- [ ] Nút thao tác chỉ có icon; tooltip chỉ chứa tên hành động, không kèm thông tin bản ghi.
- [ ] Tooltip không bị cắt; cột thao tác vẫn dùng được khi cuộn ngang.
- [ ] Loading, lỗi, rỗng, dữ liệu thiếu và trạng thái disabled hiển thị đúng.
- [ ] Badge lịch hẹn dùng chung mapping/component và đúng semantic colors.
- [ ] Kiểm tra desktop, bàn phím và focus khi mở/đóng dialog. Chỉ giao diện bệnh nhân bắt buộc kiểm tra thêm mobile. Chạy ESLint và TypeScript khi có thay đổi code.

Việc bổ sung tài liệu này không tự mở rộng phạm vi triển khai hoặc xác nhận các giao diện hiện tại đã vượt qua toàn bộ checklist.
