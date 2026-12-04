# MedConnect Frontend — Full System Context

Tài liệu tổng hợp kiến trúc, quy ước phát triển (conventions & rules), hệ thống thiết kế (typography, styling scopes), danh mục component dùng chung và cấu trúc phân hệ của ứng dụng frontend **MedConnect** (`do-an-tot-nghiep`).

---

## 1. Tech Stack & Commands

Từ `package.json`:

| Thành phần | Phiên bản / Cấu hình |
| --- | --- |
| Framework | **Next.js `^16.4.6`** (App Router, Turbopack, Cache Components & Partial Prefetching) |
| UI Library | **React `19.3.0`** / **React DOM `19.3.0`** |
| Styling | **Tailwind CSS `^4`** (`@tailwindcss/turbopack`, `tailwind-merge ^3.7.0`, `clsx ^2.1.1`) |
| Language | **TypeScript `^5`** |
| Icons | **`lucide-react ^1.59.0`** |
| QR / Barcode | `qrcode 1.5.4`, `qrcode.react 4.2.0`, `@zxing/browser ^0.2.1`, `@zxing/library 0.23.0` |
| Linter / Formatter | `eslint ^9` (`eslint-config-next 16.4.2`), `prettier ^3.10.1` |
| Package Manager | `pnpm@10.30.3` |

### Lệnh kiểm tra chuẩn (Windows PowerShell)

```powershell
# TypeScript type check
node node_modules/typescript/bin/tsc --noEmit

# ESLint
cmd /c pnpm lint

# Production build
cmd /c pnpm build

# Dev server
cmd /c pnpm dev
```

---

## 2. Workspace Rules & Conventions

Tổng hợp từ `AGENTS.md` và `docs/personal-fe-skill.md`:

### 2.1. Quy tắc Next.js 16 (`AGENTS.md`)
- Next.js 16 có thay đổi API/quy ước so với các phiên bản cũ; kiểm tra tài liệu trong `node_modules/next/dist/docs/` khi làm việc với API mới.
- Không xóa khối `<!-- BEGIN:nextjs-agent-rules -->` trong `AGENTS.md` vì `next dev` sẽ tự ghi lại.

### 2.2. Quy tắc UI/Component bắt buộc (`AGENTS.md` + `docs/personal-fe-skill.md`)
1. **Tìm mẫu trước khi code**: Tìm màn hình tương đương trong cùng phân hệ và kiểm tra `src/shared/components` trước khi tự tạo UI mới. Giữ nguyên layout, typography và action styles của phân hệ; thay đổi đặc thù giữ trong `src/features/<feature>` hoặc truyền qua prop tường minh.
2. **Ưu tiên tái sử dụng component sẵn có**: `Modal`, `DetailModal`, `DropdownMenu`, `AutoSearchBar`, `ToastMessage`, `PaginationBar` / `DataTablePagination`, `ScrollableTable`, `AdminTable`, `StatusBadge`, v.v.
3. **Không tự ý thêm nút "Làm mới thông tin"**: Không thêm nút refresh dữ liệu trang nếu prompt không yêu cầu.
4. **Phạm vi responsive mobile/desktop**:
   - Phân hệ bệnh nhân (`/patient`) hỗ trợ đầy đủ **mobile + desktop**.
   - Các phân hệ nội bộ còn lại (Lễ tân, Bác sĩ, Kỹ thuật viên, Admin) ưu tiên chuẩn **desktop** (vẫn giữ bố cục an toàn không tràn ngang).
5. **Màn hình danh sách Admin & Lễ tân**:
   - Panel & thanh công cụ: `admin-table/AdminListPanel.tsx` (+ `AdminListToolbar` / `AdminPanelBody`).
   - Bộ lọc gọn: `admin-table/AdminListFilter.tsx` (kết hợp `AdminAdvancedFilters.tsx`).
   - Bảng dữ liệu: `admin-table/AdminTable.tsx`.
   - Các phân hệ khác khi cần bảng cuộn ngang/dọc: dùng `ScrollableTable.tsx`.
   - Bắt buộc đặt `label` mô tả cho vùng cuộn (`aria-label`), ghim cột thao tác khi cuộn ngang với `stickyActions` (khi có cột thao tác), và hiển thị **`-`** cho ô thiếu dữ liệu (hoặc `Chưa cập nhật` đối với các trường chỉ đọc trong `DetailInformationSection`).
6. **Phân trang**:
   - Bảng có tổng bản ghi & chọn số dòng/trang: `pagination/DataTablePagination.tsx`.
   - Điều hướng Trước/Sau đơn giản: `pagination/PaginationBar.tsx`.
   - Bảo toàn `pageSize` đang chọn của màn hình và **quay về trang đầu (`page = 0`) khi bộ lọc thay đổi**.
7. **Tìm kiếm & Dropdown**:
   - Tìm kiếm chạy khi đang gõ: `AutoSearchBar.tsx` (debounce mặc định **300 ms**).
   - Dropdown tùy biến ngoài bộ lọc chuẩn: `DropdownMenu.tsx` + `DropdownOptions.tsx` (`DropdownOption`, `DropdownResults`).
8. **Dialog & Modal**:
   - Mọi dialog dùng `Modal.tsx` (hoặc `DetailModal.tsx` đối với modal chi tiết chuẩn).
   - **Không tạo các thẻ (card) lồng nhau** cho từng nhóm thông tin bên trong `Modal.tsx`.
   - Validation form đặt ngay gần trường nhập liệu liên quan.
9. **Thông báo tức thời**:
   - Dùng `ToastMessage.tsx` (mặc định **4000 ms** / 4 giây). Thông báo lỗi hoặc hướng dẫn cố định giữ inline.
10. **Layout workspace nội bộ**:
    - Dùng `layout/WorkspaceLayout.tsx`, `WorkspaceHeader.tsx` và `WorkspaceSidebar.tsx` cho các phân hệ nội bộ dùng sidebar (Lễ tân, Admin, Leader).
    - Không gian lâm sàng đầu-cuối (Bác sĩ, Kỹ thuật viên) dùng `layout/ClinicalHeader.tsx`.
    - Menu điều hướng theo vai trò đặt tại feature sở hữu nó.
11. **Kiểm chứng sau khi sửa shared UI**:
    - Kiểm tra trên trình duyệt ở desktop và mobile (khi Chrome DevTools khả dụng), kiểm tra điều hướng bàn phím (`Escape`, focus return) và chạy `tsc --noEmit` + `pnpm lint`.

---

## 3. Styling, Typography & Scopes (`RecordStyleProvider`)

Kiến trúc typography và scope được chia làm **2 cơ chế rõ ràng** nằm ở `src/styles/globals.css`, `src/styles/admin-typography.css`, và `src/shared/components/record-typography.css`:

### 3.1. Theme & Tokens toàn cục (`src/styles/globals.css`)
- Font mặc định: `--font-sans` (`Manrope` fallback system fonts).
- Màu thương hiệu chính: `--color-medblue-50` .. `--color-medblue-800` (`#1d4ed8` primary blue-600/700), `--color-meddark` (`#0f172a`).
- Button radius toàn cục: `--radius-button: 0.5rem` (`8px`) áp dụng thống nhất cho `button`, `[role="button"]`, `input[type=button/submit/reset]`, và link dạng nút.
- Con trỏ chuột: tự động `cursor: pointer` khi enabled và `cursor: not-allowed` khi `:disabled` / `[aria-disabled="true"]`.

### 3.2. Typography Tokens dùng chung (`.record-ui` & `.medconnect-admin-scope`)
Khai báo trong `src/shared/components/record-typography.css`:
- `--record-body-size: 13px` / `--record-body-line: 22px` (`weight: 500`)
- `--record-label-size: 13px` (`weight: 500`, màu muted)
- `--record-heading-size: 16px` / `--record-heading-line: 24px` (`weight: 700`)
- `--record-title-size: 18px` / `--record-title-line: 26px` (`weight: 800`)
- `--record-identity-size: 14px` / `--record-identity-line: 20px`
- `--record-caption-size: 12px` / `--record-caption-line: 18px` (`weight: 400`)
- `--record-badge-size: 13px` / `--record-badge-line: 18px` (`weight: 600`)
- `--record-navigation-group-size: 11px` / `--record-navigation-group-line: 22px`

### 3.3. Cách phân tách Scope giữa **Lễ tân** và **Admin / Lâm sàng**

| Scope / Class | Nguồn kích hoạt | Phân hệ áp dụng | Đặc điểm chính |
| --- | --- | --- | --- |
| **`.record-ui`** | `<RecordStyleProvider>` (`src/shared/components/RecordStyleProvider.tsx`) | **Chỉ phân hệ Lễ tân** (bọc trong `ReceptionDataProvider.tsx`) | Áp dụng đầy đủ typography + token bố cục (`--record-control-height: 44px`, `--record-panel-padding: 24px`, `--record-radius: 8px`, màu hover/selected...). Các modal/toast qua portal nhận class `record-ui` thông qua `useRecordStyle()`. **Không dùng CSS `zoom`**. |
| **`.medconnect-admin-scope`** | `WorkspaceLayout.tsx` khi `useRecordStyle() === false` | **Facility Admin, System Admin (Superadmin), Hospital Leader** | Dùng chung token chữ qua lớp ánh xạ `src/styles/admin-typography.css` (`mc-page-title`, `mc-panel-title`, `mc-section-heading`, `mc-dialog-title`, `mc-body`, `mc-caption`, `mc-status-badge`, `mc-kpi-value`...). Không bật `RecordStyleProvider` trong `/admin`. |
| **Clinical / Doctor / Technician** | `ClinicalHeader.tsx` (`max-w-[1500px]`) | **Bác sĩ (`/doctor/*`), Kỹ thuật viên (`/technician/*`)** | Không dùng sidebar workspace cố định ở màn hình chính; sử dụng `ClinicalHeader` (`px-4 sm:px-6 lg:px-8 xl:px-10` bên ngoài `max-w-[1500px]` để thẳng mép với `<main>`). |

> **Lưu ý quan trọng về `StatusBadge`**: Mọi phân hệ (Lễ tân, Bác sĩ, Facility Admin, System Admin) hiện dùng **đồng nhất kiểu `rounded-full`** từ `StatusBadge.tsx` (không còn rẽ nhánh `rounded-lg` hay ghi đè `border-radius` trong `.record-ui [data-status-badge]`).

---

## 4. Danh mục Shared Components (`src/shared/components`)

### 4.1. Layout Shells (`src/shared/components/layout/`)
- `WorkspaceLayout.tsx`: Khung chuẩn cho Admin/Lễ tân/Leader (`pl-[280px]` trên desktop cho sidebar, hỗ trợ `contained` để cuộn bên trong bảng).
- `WorkspaceSidebar.tsx`: Sidebar tối màu (`#0b5754` theme), hỗ trợ group nav, nested children, context header, avatar và mobile drawer.
- `WorkspaceHeader.tsx`: Topbar `h-20` dính trên cùng cho workspace có sidebar.
- `ClinicalHeader.tsx`: Header cho không gian lâm sàng (`doctor`, `technician`) kèm `ClinicalAccountMenu.tsx` và fallback `ClinicalHeaderFallback`.
- `PublicLayout.tsx`, `PublicHeader.tsx`, `PublicFooter.tsx`, `PatientBreadcrumb.tsx`, `PatientAccountDropdown.tsx`, `public-content-width.ts`: Khung trang công khai & cổng bệnh nhân (`/`, `/booking`, `/patient/*`, `/doctors`, `/hospitals`, `/news`, `/guides`, `/search`, `/chatbot`).
- `AccountName.tsx`: Hiển thị tên tài khoản đăng nhập chuẩn.

### 4.2. Admin & Data Table (`src/shared/components/admin-table/` & `ScrollableTable.tsx`)
- `AdminListPanel.tsx`:
  - `AdminListPanel`: Card vỏ bảng (`rounded-2xl border border-slate-200 bg-white shadow-sm`), hỗ trợ `title`, `description`, `icon`, `actions`, `headerContent`, `headerDivider`, `compactHeaderBottom`, `appointmentListLayout`, `headingLevel`.
  - `AdminListToolbar`: Thanh công cụ tìm kiếm/lọc bên trong panel (`border-b border-slate-100 bg-slate-50/70`), hỗ trợ `onSubmit`, `compact`, `disabled`.
  - `AdminPanelBody`: Vùng nội dung form/workflow theo vỏ `AdminListPanel`.
- `AdminTable.tsx`:
  - `AdminTable`: Bọc `ScrollableTable` kèm class `.medconnect-admin-table` (`admin-table.css`), hỗ trợ `compactActions`.
  - `AdminTableColumns`: Định nghĩa `<colgroup>` với `widths` cố định hoặc `fixedLastColumn` co giãn theo phần trăm cho các cột dữ liệu.
- `ScrollableTable.tsx`:
  - Bảng cuộn ngang/dọc độc lập (`role="region"`, `aria-label`), header nền tối (`bg-slate-800 text-white`), hỗ trợ `stickyHeader`, `stickyActions` (`true | 'start'`), `maxHeight`, `visibleRows`.
- `AdminDetailRow.tsx`: Dòng bảng có thể nhấn/mở chi tiết (a11y keyboard + click row).
- `AdminTableAction.tsx`: Nút icon thao tác trong cột `Thao tác` (`size-9`), hỗ trợ `tone: 'default' | 'primary' | 'danger'`, portal **tooltip** tự định vị, giữ `tabIndex={0}` khi `disabled` để người dùng bàn phím/chuột vẫn đọc được tooltip giải thích lý do chưa thể thao tác.
- `AdminListFilter.tsx`: Bộ lọc đơn giản bọc `DropdownMenu` (hỗ trợ `stackedLabel`, `compact`, `allValue`, `floatingResults`).
- `AdminAdvancedFilters.tsx`: Popover/panel chứa các bộ lọc nâng cao + badge đếm bộ lọc đang bật + nút reset.
- `AdminListLoadError.tsx`, `AdminTableText.tsx`: Hiển thị lỗi tải bảng và văn bản chuẩn trong bảng.

### 4.3. Pagination (`src/shared/components/pagination/`)
- `DataTablePagination.tsx`: Footer phân trang đầy đủ (hiển thị `from–to / total`, nút chuyển trang, chọn số dòng/trang, responsive chuyển sang `PaginationBar` trên mobile; `pageIndex` 0-based khớp `pageable.page` backend).
- `PaginationBar.tsx`: Điều hướng `Trước` / `Trang x/y` / `Sau` (1-based).
- `pagination-model.ts`: Tính toán dải số trang và khoảng hiển thị.

### 4.4. Modals, Feedback & Media
- `Modal.tsx` (+ `Modal.module.css`): Native `<dialog>` với `showModal()`, khóa cuộn body, quản lý focus return (`onAfterClose`), `size: 'sm' | 'md' | 'lg' | '2xl' | '3xl'`, `closeOnBackdrop` (mặc định `false`), `closeOnEscape` (mặc định `true`).
- `DetailModal.tsx`: Khung modal chi tiết (header tối `bg-slate-800` + `badge` + nút `X`, thân cuộn độc lập `p-5` hoặc `flush`). Xuất kèm `DetailInformationSection` cho bố cục đọc chỉ đọc 2 cột (`label` `104px` + giá trị thiếu hiển thị `Chưa cập nhật`).
- `ToastMessage.tsx`: Thông báo nổi tự ẩn sau `durationMs = 4000`, tự mount vào bên trong `<dialog>` nếu gọi trong modal đang mở ở Browser Top Layer (`showModal()`).
- `useRecordConfirmation.tsx`: Hook hỗ trợ xác nhận thao tác trong record UI.
- `SuccessResult.tsx`: Khối kết quả thao tác thành công.
- `ClinicalMediaPreview.tsx`: Xem trước hình ảnh/tài liệu cận lâm sàng.

### 4.5. Status & Domain Badges
- `StatusBadge.tsx`: Component badge gốc (`data-mc-status-badge`, `data-status-badge`), 7 tones:
  - `success` (emerald), `info` (blue), `warning` (amber), `danger` (red), `neutral` (slate), `checkedIn` (violet), `activeCare` (teal).
- `AppointmentStatusBadge.tsx`: Ánh xạ trạng thái lịch hẹn (`PENDING_SPECIALTY`, `BOOKED`, `CHECKED_IN`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`, `NO_SHOW`) -> `StatusBadge`.
- `CarePaymentBadge.tsx`: Ánh xạ trạng thái thanh toán khám (`PAID`, `UNPAID`, `FEE_PENDING`, `NOT_BILLED`, `CANCELLED`) -> `StatusBadge`.
- `CareCostBreakdown.tsx`: Hiển thị chi tiết viện phí / BHYT / chênh lệch phí.

### 4.6. Form Inputs, Search & Controls
- `AutoSearchBar.tsx` (gồm `SearchBarInput` & `AutoSearchBar`): Thanh tìm kiếm debounced mặc định `300ms`, hỗ trợ bộ gõ IME (`compositionStart`/`compositionEnd`) cho tiếng Việt có dấu và nhấn `Enter` để tìm ngay.
- `DropdownMenu.tsx` + `DropdownOptions.tsx` (`DropdownOption`, `DropdownResults`): Menu chọn custom hỗ trợ keyboard (`ArrowDown/Up/Home/End/Escape`), `radioMenu`, `floatingResults` (dùng Popover API `showPopover()` tránh bị cắt bởi container `overflow-hidden`), `openAbove`. **Lưu ý**: `floatingResults` mặc định đặt `w-full` lên thẻ bọc ngoài — khi đặt trong `flex-row`, hãy bọc trong `div` có chiều rộng cụ thể (VD `w-full shrink-0 sm:w-48`) để không ép các phần tử anh em.
- `SearchableDropdown.tsx`: Dropdown có ô tìm kiếm bên trong.
- `FormSelect.tsx`: Select chuẩn đồng bộ form.
- `DateInput.tsx`: Ô nhập ngày chuẩn (`DD/MM/YYYY`).
- `PriceInput.tsx`: Ô nhập tiền tệ.
- `PrimaryActionButton.tsx`, `AddButton.tsx`, `RadioButton.tsx`, `ToggleSwitch.tsx`.
- `PatientProfileDropdown.tsx`, `PatientProfileSelector.tsx`: Chọn hồ sơ người khám cho cổng bệnh nhân.
- `BusinessTimeProvider.tsx`: Cung cấp giờ nghiệp vụ / offset đồng hồ demo (`useDemoClockOffset()`).

---

## 5. Shared Libraries, Types & Utils (`src/shared/`)

### 5.1. `src/shared/lib/`
- `clinical-api.ts`: HTTP client (`clinicalRequest`, `ClinicalApiError`) gọi API phân hệ lâm sàng/nội bộ qua `/api/*` proxy.
- `authenticated-fetch.ts`: Helper `fetch` tự gắn token xác thực / xử lý session.
- `backend-origin.ts`: Cấu hình origin backend cho Next.js API route handlers.
- `business-time.ts`: `businessNowMs()` và các hàm xử lý thời gian theo múi giờ nghiệp vụ (`Asia/Ho_Chi_Minh`).
- `exam-queue-events.ts`: `watchExamQueue` — lắng nghe SSE (`/api/queue-events`) kết hợp fallback refresh hàng chờ cho phòng khám và phòng CLS.
- `search-pagination.ts`: `loadSearchPages` — tải dữ liệu phân trang khi tra cứu tham chiếu.
- `encounter-draft.ts`: Lưu/khôi phục bản nháp phiếu khám bệnh.
- `google-maps.ts`: Hỗ trợ tích hợp bản đồ cơ sở y tế.

### 5.2. `src/shared/types/` & `src/shared/utils/`
- `types/`: `appointment.ts` (`appointmentStatusConfig`, `normalizeAppointmentStatus`, `AppointmentStatus`), `family.ts`, `medical.ts`, `search.ts`.
- `utils/`: `date-format.ts` (`formatDisplayDate`), `queue-number.ts` (`formatQueueNumber`), `patient-profile-selection.ts`, `patient-storage.ts`.

---

## 6. Cấu trúc Route (`src/app/`) & Feature Modules (`src/features/`)

### 6.1. Cổng Công khai & Bệnh nhân
- **Routes**: `/`, `/search`, `/hospitals`, `/hospitals/[id]`, `/doctors/[id]`, `/booking`, `/chatbot`, `/news`, `/news/[articleId]`, `/tin-tuc`, `/guides/[slug]`, `/queue` (bảng gọi số công khai).
- **Patient Portal**: `/patient/login`, `/patient/register`, `/patient/forgot-password`, `/patient/profile`, `/patient/family`, `/patient/family/[patientId]/health`, `/patient/appointments`, `/patient/payments`, `/patient/payments/vnpay/return`, `/patient/results`, `/patient/notifications`, `/patient/history-access`.
- **Features**: `home`, `search`, `site-search`, `public-data`, `hospital-directory`, `hospital-detail`, `doctor-detail`, `booking`, `news`, `medical-chat`, `queue-display`, `patient-appointments`, `patient-family`, `patient-payments`, `patient-profile`, `patient-results`, `notifications`, `appointment-tracking`, `auth`.

### 6.2. Phân hệ Lễ tân (`/reception`)
- **Routes**: `/reception` (Đăng ký/tiếp nhận tại quầy), `/reception/appointments` (Tra cứu lịch hẹn), `/reception/payments` (Thu viện phí / hóa đơn), `/reception/preview`.
- **Features**: `src/features/reception/` (`ReceptionDataProvider` bật `RecordStyleProvider`, `ReceptionSidebar`, `ReceptionRegistration`, `ReceptionAppointmentList`, `ReceptionAppointments`, `ReceptionSpecialtyChange`, `ReceptionBilling`, `ReceptionInvoiceList`, `ReceptionQrScanner`, `ReceptionQrImageUpload`, `ReceptionCheckInResult`, `ReceptionDialog`).
- **API Proxy**: `/api/clinic/[...segments]`.

### 6.3. Phân hệ Bác sĩ (`/doctor`) & Kỹ thuật viên CLS (`/technician`)
- **Doctor Routes**: `/doctor` -> `/doctor/queue` (Hàng chờ phòng khám), `/doctor/work-schedules` (Lịch làm việc của tôi), `/doctor/encounters/[encounterId]`, `/doctor/encounters/[encounterId]/history/[historyId]`, `/doctor/emergency`, `/clinic/encounters/[id]`.
- **Technician Routes**: `/technician` -> `/technician/queue` (Hàng chờ CLS), `/technician/patients/[encounterId]`.
- **Features**:
  - `clinical-queue`: Dùng chung cho hàng chờ lâm sàng (`QueueShiftSummary`, `QueueToolbar`, `QueuePatientList`, `PatientIdentity`, `CallingPatientModal`, `queue-utils.ts`, `queue-options.ts`).
    - *Phân tách chế độ*: Doctor Queue truyền `layout="table"` + `autoSearch` + `intake` + `onCallNext` + `onResumeReturn` + `onPresent` (sử dụng `AdminListPanel`, `ScrollableTable`, `DropdownMenu`, `StatusBadge`, `AdminTableAction`); Technician Queue giữ layout thẻ card không truyền các prop bảng trên.
  - `doctor-queue`, `doctor-schedule`, `doctor-consultation`, `doctor-emergency`, `encounters`, `technician-queue`.

### 6.4. Phân hệ Quản trị & Lãnh đạo (`/admin`, `/leader`)
- **Routes**: `/admin/facility` (Quản trị cơ sở y tế), `/admin/facility/work-schedules` (Phân công lịch làm việc), `/admin/system` (Superadmin / Quản trị hệ thống), `/leader/notable-encounters` (Ca khám lưu ý).
- **Features**: `facility-admin`, `work-schedules`, `system-admin`, `hospital-leader`.
- **API Proxies**: `/api/admin/facility/[...segments]`, `/api/admin/system/[...segments]`.

---

## 7. Tài liệu tham chiếu liên quan trong `docs/`
- `docs/personal-fe-skill.md`: Quy tắc nhanh về UI/Modal/Scope typography giữa Lễ tân và Admin.
- `docs/le-tan.md`: Nghiệp vụ phân hệ Lễ tân.
- `docs/mau-giao-dien-danh-sach-lich-hen.md`: Mẫu giao diện danh sách lịch hẹn chuẩn.
- `docs/tu_dien_du_lieu.md`: Từ điển dữ liệu hệ thống.
- `docs/thiet-ke-he-thong/*`: Tài liệu thiết kế hệ thống (Sequence, Use Case, Scenario, User Flow, Database, Entry points).
