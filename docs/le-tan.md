$frontend-design
$ui-ux-pro-max

> **Hướng dẫn styling hiện hành:** đọc mục “Chuẩn kích thước 80% và bộ lọc nâng cao — đã duyệt 30/11/2026” ở cuối file trước khi triển khai. Mục này thay thế các mô tả styling cũ nếu có khác biệt. Các phần kết quả triển khai trước đó là lịch sử, không phải xác nhận mọi màn hiện tại đã theo chuẩn mới.

Thực hiện đánh giá và cải thiện toàn bộ UI/UX của phân hệ lễ tân trong dự án Next.js hiện tại.

## Bối cảnh

- Dự án đang trong giai đoạn cuối phát triển.
- Đã có hệ thống shared component, design system và AGENTS.md.
- Nghiệp vụ của phân hệ lễ tân đã được xây dựng.
- Mục tiêu là cải thiện chất lượng thiết kế, tính nhất quán và trải nghiệm thao tác mà không thay đổi nghiệp vụ hiện tại.

Sử dụng frontend-design để cải thiện chất lượng thiết kế giao diện và ui-ux-pro-max để đánh giá usability, visual consistency và khả năng tái sử dụng component.

## 1. Rà soát toàn bộ phân hệ lễ tân

Đọc toàn bộ page, layout, component, stylesheet và shared component được sử dụng trong phân hệ lễ tân.

Đánh giá từng màn hình theo các tiêu chí:

- Bố cục tổng thể và khả năng tận dụng không gian.
- Visual hierarchy.
- Cách phân nhóm các thông tin liên quan.
- Typography, spacing, padding và alignment.
- Mật độ thông tin.
- Tính nhất quán của button, input, dropdown, table, modal và badge.
- Phân cấp primary action và secondary action.
- Sự thuận tiện khi lễ tân thực hiện nghiệp vụ liên tục.
- Khả năng tái sử dụng shared component.
- Loading, empty, error, success và disabled state.
- Responsive layout.

Không chỉ giới hạn đánh giá ở các vấn đề tôi đã liệt kê bên dưới. Chủ động phát hiện các vấn đề giao diện khác trong toàn bộ phân hệ.

## 2. Chuẩn hóa dropdown

Hiện tại, một số dropdown chưa sử dụng shared component:

`src/shared/components/DropdownOptions.tsx`

Một số dropdown cũng chưa đồng nhất về style.

Hãy:

- Thống kê toàn bộ dropdown trong phân hệ lễ tân.
- Xác định dropdown nào đã sử dụng DropdownOptions và dropdown nào chưa sử dụng.
- Phân tích API, tính năng và style của DropdownOptions hiện tại.
- Đề xuất thay thế các dropdown tự triển khai bằng shared component nếu tương thích.
- Kiểm tra sự nhất quán về chiều cao, padding, font size, border, border radius, icon, trạng thái hover, focus, selected và disabled.
- Phân biệt dropdown lựa chọn giá trị, dropdown tìm kiếm và dropdown menu hành động.
- Không ép sử dụng DropdownOptions nếu shared component khác phù hợp hơn.
- Không làm mất tính năng hoặc thay đổi hành vi nghiệp vụ của dropdown hiện tại.

Ưu tiên tái sử dụng component hiện có thay vì tạo thêm component mới.

## 3. Cải thiện giao diện đăng ký khám offline và tạo mới hồ sơ bệnh nhân

Bố cục hiện tại của các màn hình này chưa đẹp và cần được đánh giá lại.

Hãy xem xét:

- Bố cục tổng thể của trang.
- Sự liên kết giữa page header và vùng nội dung.
- Cách phân tách các tác vụ tìm kiếm, chọn bệnh nhân, tạo mới hồ sơ và đăng ký khám.
- Cách hiển thị thông tin bệnh nhân đã chọn.
- Cách phân nhóm các trường thông tin trong form.
- Số lượng cột, chiều rộng trường nhập và khoảng cách giữa các nhóm.
- Cách bố trí các bước đăng ký khám.
- Cách trình bày chuyên khoa, loại hình khám, ngày và khung giờ.
- Cách bố trí nút quay lại, tiếp tục, xác nhận và hủy.
- Khoảng trắng dư thừa và các lớp card/panel không cần thiết.
- Khả năng thao tác nhanh và hạn chế nhầm lẫn giữa các bệnh nhân.

Được phép đề xuất thay đổi bố cục ở cấp độ màn hình nếu giúp giao diện đẹp hơn, dễ sử dụng hơn và tận dụng không gian tốt hơn.

Giữ nguyên luồng nghiệp vụ, điều kiện validation, dữ liệu và API contract.

## 4. Cải thiện giao diện check-in bằng QR

Đánh giá và đề xuất cải thiện giao diện check-in thông qua:

- Quét QR bằng camera.
- Tải ảnh chứa mã QR.

Tập trung vào:

- Bố cục tổng thể của trang check-in.
- Cách chuyển đổi giữa hai phương thức.
- Vị trí và kích thước vùng camera.
- Vùng tải ảnh QR và xem trước ảnh.
- Hướng dẫn thao tác.
- Phân cấp thông tin và hành động.
- Các trạng thái chờ quét, đang xử lý, thành công và thất bại.
- Trạng thái camera chưa được cấp quyền hoặc không khả dụng.
- Cách hiển thị thông tin lịch hẹn và bệnh nhân sau khi đọc QR thành công.
- Sự nhất quán với các màn hình khác của lễ tân.

Không thay đổi logic xử lý QR, camera, xác thực lịch hẹn và check-in.

## 5. Đánh giá giao diện thực tế

Nếu môi trường hỗ trợ, hãy chạy ứng dụng và kiểm tra trực tiếp từng màn hình trên trình duyệt.

Ưu tiên kiểm tra ở các kích thước desktop phổ biến như 1366×768, 1440×900 và 1920×1080.

Không chỉ đánh giá dựa trên JSX và CSS.

Nếu không thể truy cập trình duyệt, hãy ghi rõ những nhận định nào cần xác minh bằng screenshot.

## 6. Kết quả đầu ra

Với mỗi màn hình, cung cấp:

- Tên màn hình.
- File và component liên quan.
- Điểm đang làm tốt và nên giữ nguyên.
- Các vấn đề về UI/UX.
- Phương án cải tiến cụ thể.
- Mô tả bố cục trước và sau khi cải tiến.
- Shared component có thể tái sử dụng.
- Phạm vi chỉnh sửa.
- Mức độ ưu tiên và rủi ro.

Sau đó, lập kế hoạch triển khai theo từng màn hình hoặc nhóm component liên quan.

## Ràng buộc

- Tuân thủ AGENTS.md.
- Giữ nguyên design system, font và bảng màu hiện tại.
- Ưu tiên tái sử dụng shared component.
- Không thay đổi nghiệp vụ, API contract, routing hoặc phân quyền.
- Không thêm dependency.
- Không sửa shared component có phạm vi ảnh hưởng toàn hệ thống khi chưa được phê duyệt.
- Không thêm card, icon, animation hoặc hiệu ứng chỉ vì mục đích trang trí.
- Ưu tiên giao diện chuyên nghiệp, tinh gọn, rõ ràng và phù hợp với môi trường bệnh viện.

Ở bước này, chỉ thực hiện đánh giá và lập phương án cải tiến. Chưa chỉnh sửa code.

Sau khi tôi phê duyệt, triển khai lần lượt từng nhóm cải tiến và dừng lại sau mỗi nhóm để tôi kiểm tra giao diện thực tế.

---

## Kết quả rà soát và triển khai — 30/11/2026

Người dùng đã yêu cầu tiếp tục triển khai sau khi phân tích. Thực hiện nhóm nhỏ đầu tiên và dừng để nghiệm thu theo quy trình hiện tại.

### Cơ sở đánh giá

- Đối chiếu source của các màn hình đang được nối vào `ReceptionLiveScreen`, các component hồ sơ, đặt khám, QR, phân khoa và viện phí, cùng các shared component liên quan.
- Giữ Manrope, bảng màu blue/slate, kiểu card và action hiện có. Tham chiếu cách chia nhóm trong `FamilyMemberFormDialog.tsx`, cách trình bày thông tin đối chiếu trong `ReceptionInvoiceDetails.tsx`, và bộ danh sách `ReceptionAppointmentList.tsx`.
- **Chưa xác minh trực quan:** công cụ đọc được accessibility tree cửa sổ lễ tân, nhưng thao tác báo thiếu geometry và screenshot trả về cửa sổ Edge khác. Không coi đây là kiểm chứng bố cục. Cần kiểm tra desktop 1366×768, 1440×900, 1920×1080 với ứng dụng đang chạy đúng phiên bản source.
- `ReceptionDataProvider.tsx` hiện đặt `demo: false`. Không lấy select phương thức thanh toán trong nhánh demo làm yêu cầu đổi giao diện thật. `ReceptionOverview`, các component trong `ReceptionLifecycle` và `ReceptionDemoControls` không được nối vào màn hình chính hiện tại; không đưa chúng thành tác vụ mới.

### Rà soát theo màn hình

| ID / Màn hình | Điểm giữ nguyên và dẫn chứng | Hiện trạng / vấn đề | Phương án và trước → sau | Shared / tham chiếu | Ưu tiên; rủi ro; phạm vi |
| --- | --- | --- | --- | --- | --- |
| LT-01 — Tạo hồ sơ | `ReceptionRegistration.tsx`, `CreateReceptionPatient`: có chặn gửi lặp, giữ dữ liệu khi lỗi, DateInput và RadioButton | Trước sửa: sáu trường được map thành grid hai cột cùng cấp; giới tính đứng sau thông tin liên hệ; chưa có dấu bắt buộc; chiều rộng tên và địa chỉ giống các trường ngắn | Đã chia định danh và liên hệ/BHYT; tên chiếm cả hàng trong nhóm chính; CCCD và ngày sinh cạnh nhau; giới tính nằm cùng nhóm; hai nhóm cạnh nhau từ xl, xếp dọc ở chiều rộng thấp hơn. Input/radio/action tối thiểu 44px, footer có một nút xác nhận | DateInput, RadioButton; cách phân nhóm của FamilyMemberFormDialog | High; Low; Local |
| LT-02 — Chọn/đổi bệnh nhân | `ReceptionRegistration.tsx`, `ReceptionBooking.tsx`: đã có modal xác nhận khi đổi hồ sơ và giữ phiên đăng ký khi quay lại tìm kiếm | Trước sửa: modal đổi người chỉ hiển thị tên; banner phiên đăng ký chỉ có tên; metadata ở đầu đặt khám ghép thành một dòng dài | Đã thêm mã bệnh nhân và ngày sinh ở banner/modal; đầu đặt khám dùng dl 2–4 cột cho mã, ngày sinh, giới tính, CCCD đã che. Nút đổi bệnh nhân giữ nguyên callback và điều kiện khóa | Modal, ToastMessage; kiểu dl của ReceptionInvoiceDetails | High; Low; Local |
| LT-03 — Đăng ký khám offline | `ReceptionBooking.tsx`: đang tái sử dụng các bước khám, lịch và khung giờ của booking; có tự chọn slot, báo hết chỗ, tính phí và xác nhận | Các bước trước vẫn hiển thị toàn bộ qua ProgressiveBookingSection. Source xác nhận có nhiều section; mức độ dài/rườm rà cần screenshot khi đi đến bước xác nhận, không kết luận là lỗi chỉ từ số card | Giữ trình tự và lựa chọn. Sau nghiệm thu LT-01/02, đo chiều cao ở bước 3–4 rồi mới quyết định giảm padding/card hoặc rút gọn phần tóm tắt; không tự đổi sang wizard/accordion khác | BookingStep1Mode, BookingScheduleStep, CareCostBreakdown | Medium; Medium; Local, cần kiểm tra shared booking nếu sửa |
| LT-04 — Check-in QR | `ReceptionAppointments.tsx`, `ReceptionQrScanner.tsx`, `ReceptionQrImageUpload.tsx`: có tra mã tự động, camera modal riêng, nút chọn ảnh; camera có lỗi quyền/thiết bị, hướng dẫn sau 8 giây và thử lại; ảnh xử lý tại trình duyệt | Khối nhập mã max820px nhưng phần lịch hẹn sau tra cứu không có cùng giới hạn. Ảnh không có preview/tên file, chỉ có nút và trạng thái đọc. Khối hướng dẫn camera có thể chiếm chiều cao đáng kể; cần screenshot | Đề xuất đồng bộ vùng tra cứu và kết quả, chia rõ định danh bệnh nhân với thông tin lịch; bổ sung tên ảnh/preview có giới hạn nếu cần, xóa preview cũ khi đổi phương thức. Giữ ba cách nhập mã/camera/ảnh, không tự check-in sau đọc QR; giữ decoder, timer, dọn camera và guard request | AutoSearchBar, ReceptionDialog hiện có; mẫu thông tin bệnh nhân từ LT-02 | High; Medium; Local |
| LT-05 — Phân chuyên khoa | `ReceptionAppointments.tsx` nhánh pending: có danh sách chờ, xem chi tiết, trạng thái rỗng và lựa chọn chỗ đã giữ | Đang tự dựng danh sách/phân trang; select ghép chuyên khoa, bác sĩ, phòng, công suất vào một chuỗi. Nội dung dài cần kiểm tra độ dễ đọc trên màn hình thật | Giữ thông tin và điều kiện giữ chỗ; chuyển panel/pagination sang shared trong nhóm riêng. Với select, tách label và mô tả khi dùng dropdown tương thích; không gộp với luồng chuyển khoa vì quy tắc khác nhau | AdminListPanel, PaginationBar; DropdownMenu/DropdownOption | Medium; Medium; Local |
| LT-06 — Đổi chuyên khoa | `ReceptionSpecialtyChange.tsx`: đã tách chuyên khoa và khung giờ, thông báo tác động check-in, bảo lưu tiền/thu thêm/hoàn tiền, chặn xác nhận khi chưa có quote | Hai native select có style khác các bộ lọc, option khung giờ dài. Có nhiều vùng thông tin phí; cần screenshot trước khi kết luận phải gộp | Chuẩn hóa trình bày select, làm rõ khoa/phòng đích và phần chênh lệch. Giữ nguyên cảnh báo, dữ liệu phí, quote, required, điều kiện disabled và callback | DropdownMenu/DropdownOption hoặc SearchableDropdown; CareCostBreakdown | Medium; Medium; Local |
| LT-07 — Danh sách lịch hẹn | `ReceptionAppointmentList.tsx`: AdminListPanel/Toolbar, AutoSearchBar, DateInput, AdminListFilter, AdminTable stickyActions, phân trang, trạng thái lỗi/rỗng/tải | Bộ lọc ngày có nhãn xếp trên, trạng thái/ca cũng stackedLabel. Không có bằng chứng cần thay bố cục hiện tại; cần desktop để xác nhận chiều rộng cột và thanh cuộn | Giữ làm mẫu danh sách. Chỉ chỉnh cột/wrapping nếu kiểm tra thực tế phát hiện cắt dữ liệu hoặc thao tác bị khuất | Bộ admin-table, DataTablePagination | Low; Low; Local |
| LT-08 — Viện phí | `ReceptionInvoiceList.tsx`, `ReceptionBilling.tsx`, `ReceptionInvoiceDetails.tsx`: đã tách đối chiếu bệnh nhân, tổng hợp tiền và chi tiết dịch vụ; có khóa thao tác và checkbox xác nhận thu | Filter trạng thái hóa đơn không có stackedLabel như lịch hẹn. Nút làm mới trạng thái trong modal dùng text-xs/min-h-8; cần kiểm tra khả năng đọc khi làm việc liên tục | Nhóm polish riêng: đồng bộ nhãn bộ lọc; đối chiếu kích thước action trong modal. Không thay đổi ý nghĩa trạng thái hóa đơn/phí khám, số tiền, điều kiện thu/hoàn hoặc quy trình xác nhận | AdminListFilter; Modal, PriceInput, CarePaymentBadge | Low; Low; Local |

Các đường dẫn component lễ tân trong bảng nằm dưới `src/features/reception/components/`, trừ các file layout/provider được nêu rõ. Các nhận xét về cấu trúc và style được xác nhận từ source; các kết luận về mức độ chật, cân đối hoặc vùng nhìn thấy còn cần screenshot.

### Kiểm kê dropdown

| Màn hình / file | Loại và số instance | Hiện tại | Hướng xử lý |
| --- | --- | --- | --- |
| ReceptionAppointmentList | Lựa chọn trạng thái và ca: 2 | AdminListFilter → DropdownMenu + DropdownResults/DropdownOption | Đã dùng shared gián tiếp, giữ nguyên |
| ReceptionInvoiceList | Lựa chọn trạng thái: 1 | AdminListFilter → DropdownMenu + DropdownResults/DropdownOption | Giữ nguyên, cân nhắc stackedLabel cho cùng cách trình bày |
| ReceptionBooking | Chuyên khoa có tìm kiếm: 1 | BookingSearchSelect tự dựng surface và option, không dùng DropdownOptions | Ưu tiên adapter tại lễ tân dùng shared; giữ matchesBookingQuery để không mất tìm kiếm tiếng Việt không dấu. Không sửa shared booking ảnh hưởng bệnh nhân trong nhóm hiện tại |
| ReceptionAppointments, pending | Chuyên khoa/bác sĩ/phòng: 1 | Native select | Đánh giá DropdownMenu hoặc SearchableDropdown với mô tả nhiều dòng; phải giữ giá trị slotId, required, disabled và chỗ giữ |
| ReceptionSpecialtyChange | Chuyên khoa và phòng/khung giờ: 2 | Native select | Cùng nhóm chuẩn hóa; reset slot khi đổi khoa và quote theo slot giữ nguyên |
| ReceptionQrScanner | Thiết bị camera: 1, chỉ hiện khi có nhiều camera | Native select, padding/viền riêng | Có thể dùng DropdownMenu; giữ chọn tự động, deviceId và vòng đời camera. Chưa sửa trong nhóm hồ sơ |
| Hai bảng danh sách qua DataTablePagination | Số dòng mỗi trang: 2 | Native select bên trong shared pagination | Shared đang hoạt động; giữ nguyên. Nếu cần style riêng, dùng renderPageSize sẵn có, không sửa global |
| ClinicalAccountMenu trong WorkspaceHeader | Menu điều hướng/tài khoản: 1 | Shared menu có link và đăng xuất; không dùng DropdownOptions | Đây là menu hành động/điều hướng; không ép thành dropdown chọn giá trị |
| ReceptionBilling, chỉ nhánh demo | Phương thức thanh toán: 1 | Native select, không hiện ở provider thật | Không đổi; không tính vào dropdown của luồng thật |

`DropdownOptions.tsx` chỉ cung cấp bề mặt kết quả và nút option: placement inline/overlay, giới hạn chiều cao, overflow/overscroll, selected/active, label/description/status/trailing và style focus. Nó không cung cấp trigger, tìm kiếm, required hay toàn bộ keyboard model. Vì vậy ưu tiên wrapper sẵn có: AdminListFilter cho filter danh sách, DropdownMenu cho chọn giá trị, SearchableDropdown cho tìm kiếm. Không thay native select chỉ bằng DropdownResults.

Các mức chiều cao hiện có: DropdownMenu tối thiểu 44px; BookingSearchSelect dùng py-3; camera dùng py-2; select pagination tối thiểu 40px. Không cần ép control phân trang thành control form lớn. Không sửa shared component toàn hệ thống trong đợt này.

### Kế hoạch và tiến độ

1. **Nhóm A — LT-01, LT-02: đã triển khai, chờ nghiệm thu.** Hai file code: ReceptionRegistration.tsx và ReceptionBooking.tsx. Thay bố cục/label/metadata, không sửa handler/API/validation. Tài liệu theo dõi nằm ngay trong file này.
2. **Nhóm B — Dropdown lễ tân: B1 đã triển khai, chờ nghiệm thu; phần còn lại chưa triển khai.** Xử lý chuyên khoa, phân khoa, chuyển khoa và camera sau khi duyệt từng phạm vi; giữ các filter và pagination đã dùng shared. Kiểm tra Escape, Tab, mở/đóng, chọn lại, disabled và option dài.
3. **Nhóm C — LT-04, QR/check-in: chưa triển khai.** Đồng bộ vùng tra cứu/kết quả và phản hồi ảnh/camera; kiểm thử camera thật, đọc ảnh và trường hợp nhập mã khi có request đang chạy. Không đổi logic QR.
4. **Nhóm D — LT-03, LT-05, LT-08: chờ kiểm tra trực quan và duyệt phạm vi.** Giảm mật độ phần đặt khám nếu có bằng chứng; chuẩn hóa panel phân khoa và polish viện phí. Không cần redesign các bảng LT-07/08.

### Nghiệm thu nhóm A

- Form có đủ các tên field cũ: fullName, dob (ISO qua DateInput), nationalId, gender, phone, address, insuranceNo. Giữ mặc định giới tính, maxLength, quy tắc bắt buộc, chuẩn hóa payload và chặn gửi lặp.
- Tab tìm/tạo và xác nhận bỏ bản nháp giữ hành vi. Tìm 0/nhiều kết quả, tải thêm, lỗi/tải lại, đi từ patientCode vẫn hoạt động.
- CCCD 12 chữ số từ từ khóa vẫn điền sẵn vào form mới.
- Khi đang có phiên đăng ký, quay lại chọn người khác: banner và modal có tên/mã/ngày sinh để đối chiếu; giữ hồ sơ hoặc chuyển hồ sơ đúng lựa chọn.
- Đầu bước đăng ký có tên nổi bật và metadata riêng; số CCCD vẫn được che. Nút Đổi bệnh nhân và các bước chọn hình thức/khoa/ngày/slot/xác nhận giữ nguyên.
- Kiểm tra desktop 1366×768, 1440×900, 1920×1080; tên/mã dài, Tab theo thứ tự đọc, phím mũi tên ở tab và radio, mở lịch ngày sinh. Các kích thước này chưa được xác minh bằng screenshot.
- Kiểm thử API tạo hồ sơ/đăng ký thật chưa chạy trong môi trường này; không đánh dấu nghiệm thu nghiệp vụ từ kết quả lint/type-check.

### Kết quả kiểm tra nhóm A

- Đạt ESLint cho hai file thay đổi: `node node_modules/eslint/bin/eslint.js src/features/reception/components/ReceptionRegistration.tsx src/features/reception/components/ReceptionBooking.tsx`.
- Đạt TypeScript toàn dự án: `node node_modules/typescript/bin/tsc --noEmit --incremental false`.
- Đạt `git diff --check`; đã review diff, không thay handler tạo hồ sơ/đặt khám, API, routing hoặc phân quyền. Không sửa shared component.
- `pnpm exec` gặp lỗi quyền tạo symlink của store trong sandbox; chạy trực tiếp các CLI đã có trong node_modules để hoàn thành lint/type-check, không cài dependency.
- Chưa chạy kiểm thử tương tác bàn phím, browser ở các kích thước desktop hoặc luồng nghiệp vụ với backend. Đây là các mục nghiệm thu thủ công còn lại.
- Không commit/push; không khôi phục các tài liệu FE-implementation.md/plan.md đang được xóa trong thay đổi có sẵn của workspace, không sửa script QR chưa được theo dõi có sẵn.
- Điều chỉnh theo phản hồi: giới tính cùng hàng Họ và tên từ sm; bỏ fieldset bao ngoài, dùng nhóm nút radio không hiển thị chấm tròn, giữ name/value/default/required và tương tác bàn phím.
- Điều chỉnh tiếp theo theo RegisterScreen → RegisterPage → components/RegisterFormStep: form một luồng max-w-3xl; Họ tên toàn hàng, Ngày sinh/Giới tính cùng hàng, CCCD toàn hàng, Điện thoại/BHYT cùng hàng, Địa chỉ toàn hàng. Bỏ hai cột phân nhóm cũ; giữ giới tính dạng nút và toàn bộ xử lý dữ liệu.
- Thu gọn form tạo hồ sơ cho desktop zoom 100%: card max-w-3xl padding16–20px, control40px, khoảng cách12px, giữ chữ14px; không đổi kích thước toàn hệ thống.


### Nhóm B1 — Dropdown chuyên khoa đăng ký tại quầy

- Đã thay BookingSearchSelect ở ReceptionBooking.tsx bằng SearchableDropdown với placement overlay và DropdownResults/DropdownOption. Không sửa component shared hoặc màn hình bệnh nhân.
- Giữ matchesBookingQuery để tìm tiếng Việt không dấu; giữ specialtyId dạng số, chooseSpecialty, reset ngày/slot và chuyển bước như trước. Chọn lại mục hiện tại chỉ đóng dropdown.
- Kết quả có vùng cuộn giới hạn min(16rem,40dvh), không làm dài phần đăng ký. Phân biệt không có chuyên khoa với từ khóa không khớp.
- Wrapper shared giữ focus vào tìm kiếm khi mở, Escape đóng/trả focus, Tab và đóng khi rời vùng dropdown. Chưa kiểm chứng các tương tác này trên browser trong đợt B1.
- Nghiệm thu: mở khi tải xong; tìm tên có dấu/không dấu; tìm không khớp; chọn chuyên khoa và kiểm tra bước lịch; quay lại đổi khoa kiểm tra reset ngày/slot; chọn lại khoa hiện tại; thử Escape/Tab và danh sách dài ở zoom100% desktop.
- Các select phân khoa, chuyển khoa, thiết bị camera và các nhóm C/D chưa triển khai. Không coi việc thay một dropdown là hoàn thành cả nhóm B.
- Kiểm tra B1: ESLint ReceptionBooking.tsx, TypeScript toàn dự án (--noEmit --incremental false) và git diff --check đều đạt. Đã review diff; chưa chạy luồng backend hoặc kiểm tra trực quan/keyboard trên trình duyệt. Không commit/push.
- Compact toolbar lịch hẹn theo yêu cầu: shared AdminListToolbar và AdminListFilter thêm compact opt-in, bỏ nhãn trên, ngày giữ label sr-only/icon; dropdown mặc định không tiền tố, giá trị đã chọn có tiền tố ngữ cảnh. Cao44px, gap8px, py12px; desktop một hàng từ xl, search co giãn; màn hẹp wrap. Không đổi lọc/debounce/page reset. Cần kiểm tra desktop100%, mobile, Tab/Escape/mũi tên và lịch ngày sinh/ngày khám bằng browser; chưa kiểm chứng trực quan.
- Theo yêu cầu: cột thao tác lịch hẹn dùng Eye ghost / LogIn primary 36x36px, icon20px, cột80px và căn giữa. Giữ nguyên callback/điều kiện; tooltip hover/focus và aria-label, wrapper có thể focus để đọc lý do disabled. Không có shared IconButton/Tooltip phù hợp trong codebase; trình bày cục bộ, không thêm dependency. Chưa kiểm chứng tooltip/scroll bằng browser.
- Shared action separator: scrollable-table.css thêm border/bóng nhẹ thường trực cho stickyActions start/end; bóng khi còn dữ liệu bị che giảm từ30% xuống18%. AdminTable kế thừa; áp dụng các bảng đã opt-in ở lễ tân, admin, thuốc bác sĩ và thanh toán bệnh nhân. Loại trừ cell colspan như trước; không đổi kích thước, vị trí, scroll handler hoặc nghiệp vụ. Cần kiểm tra bảng vừa màn hình/cuộn ngang, đầu/cuối, hover hàng, header và mobile bằng browser.
- Theo phản hồi tăng độ rõ separator: viền slate400 (#94a3b8), bóng thường20%, khi có overflow26%; giữ mép phân cách theo stickyActions start/end. CSS-only, git diff --check đạt; chưa xác minh trực quan.
- Chốt separator theo CSS người dùng cung cấp: border-right cho start, border-left cho end 1px #cbd5e1; shadow 1px #cbd5e1 + 4px/8px/-3px opacity12%, đồng nhất cả trạng thái overflow. CSS-only; diff check đạt.
- Khắc phục phản hồi không thấy shadow: AdminTable dùng border-collapse collapse có thể ảnh hưởng shadow trên cell. Chuyển bóng sang pseudo-element gradient8px opacity12% ở mép tiếp giáp, pointer-events:none; giữ border, hỗ trợ start/end và bỏ qua colspan. Chưa xác minh rendering bằng browser; diff check đạt.
- Thêm cột Hình thức khám sau Bệnh nhân trong bảng lịch hẹn: BHYT/Dịch vụ từ serviceType, thiếu dữ liệu hiện dấu gạch ngang. Bỏ dòng phụ trùng dưới tên; cập nhật colgroup/min-width/colspan8, giữ Thao tác cuối bảng và logic lọc/check-in.
- Bộ lọc Hình thức khám FE + BE (đã duyệt mở rộng phạm vi): thêm serviceType BHYT/SERVICE tùy chọn vào request; query EXISTS RoomEntity theo cùng cơ sở dùng chung cho danh sách/count/tìm patientIds. Không chọn giữ toàn bộ lịch kể cả chưa có phòng; chọn BHYT/Dịch vụ chỉ lấy lịch có phòng tương ứng. FE dùng AdminListFilter compact, reset trang và query key khi đổi. Đã sửa đúng6 file code đã thống nhất; không đổi database/controller/shared component. ESLint FE và TypeScript đạt; Maven test bị chặn ở testCompile bởi GlobalExceptionHandlerStreamTest (handleUnexpected) và BhytFamilyBookingTest (constructor thiếu QueueChangeService), ngoài6 file thay đổi. Chưa chạy được test/runtime API/database hoặc browser. Maven offline compile độc lập đạt. Git diff --check FE/BE đạt. Cần khởi động lại backend sau khi build trước khi nghiệm thu filter; không commit/push.


### Đồng bộ dropdown/bảng lịch hẹn và admin bệnh viện

Người dùng yêu cầu kiểm tra bằng frontend-design + ui-ux-pro-max và triển khai sang tất cả bảng admin bệnh viện. Giữ font/palette, callback, API, bộ lọc và quyền hiện tại. Đánh giá lần này từ source; chưa có screenshot/browser tin cậy để xác nhận ở zoom100%.

| Phát hiện từ source | Thay đổi |
| --- | --- |
| Toolbar compact lịch hẹn ép nowrap từ xl; khi đủ4 filter có thể bóp nhỏ search | Cho phép wrap khi thiếu chỗ, search tối thiểu12rem từ sm. Giữ một hàng khi đủ chỗ, cao44px, gap8px và nhãn truy cập |
| Admin dùng ALL thay vì chuỗi rỗng và mặc định ghi Tất cả không rõ ngữ cảnh | AdminListFilter thêm allValue opt-in; hiện Tất cả trạng thái/chuyên khoa/vai trò, giá trị cụ thể có inline label |
| Trigger dropdown có thể wrap nội dung trong height44px; danh sách popup ngắn theo trigger | Compact filter truncate giá trị dài, giữ accessible name đầy đủ; popup tối thiểu12rem và giới hạn theo viewport. Admin panel cho phép popup hiện ngoài panel |
| Lịch hẹn có tooltip riêng, các action admin cao32px hoặc chỉ có chữ | Thêm shared AdminTableAction: nút36px/icon20px, ghost/primary/danger, tooltip hover/focus, Escape, aria-label, disabled. data-row-action tránh click tooltip kích hoạt chi tiết hàng |
| Cột thao tác admin rộng190–340px dù chỉ1–3 control | Thu còn80px cho1 action,136px cho edit+switch,152px cho3 action. Căn giữa header/cell bằng compactActions opt-in của AdminTable; giữ border/gradient sticky sẵn có |
| Header một số bảng admin thiếu scope | Thêm scope=col cho các header đã chỉnh |
| Chọn dịch vụ xét nghiệm hiện dropdown inline làm dài toolbar | SearchableDropdown có hideLabel opt-in giữ label sr-only; chọn dịch vụ dùng overlay và DropdownOptions sẵn có, không đổi tìm kiếm/onChange |

Phạm vi đã áp dụng:
- ResourceListView: khoa, chuyên khoa, phòng, nhân viên, dịch vụ; giữ nguyên switch và điều kiện khóa trạng thái.
- FacilityMedicines: thuốc cơ sở và danh mục thuốc dùng chung; giữ thêm thuốc/điều chỉnh tồn kho và focus khi mở editor.
- HospitalArticles: bảng bài viết; giữ tìm bằng submit, xác nhận ẩn/duyệt/xóa và callback hiện tại;3 action icon với tên rõ ràng.
- ClinicalSettings: bảng chỉ số xét nghiệm; giữ chọn dịch vụ, validation, chỉnh sửa và phân trang.
- DashboardAssignmentsPreview đã dùng AdminTable, có caption/scope, trạng thái và phân trang; không có cột action nên giữ nguyên.
- ScheduleGrid là ma trận ngày/ca với header nhiều tầng và dropdown phân công, đã dùng DropdownMenu/DropdownOption và ScrollableTable. Giữ cấu trúc nghiệp vụ này, không ép thành bảng danh sách/cột thao tác.
- Không thay select trong form biên tập thành filter; đây là trường dữ liệu nghiệp vụ, ngoài phạm vi toolbar.

File thay đổi đợt này: AdminTableAction.tsx (mới), AdminListFilter.tsx, AdminListPanel.tsx, AdminTable.tsx, admin-table.css, SearchableDropdown.tsx; ReceptionAppointmentList.tsx; ResourceListView.tsx, FacilityMedicines.tsx, HospitalArticles.tsx, ClinicalSettings.tsx; và tài liệu này. Giữ các thay đổi có sẵn khác của workspace.

Nghiệm thu thủ công còn lại:
1. Desktop1366/1440/1920 zoom100%: mặc định và giá trị filter dài; search đủ chiều rộng, wrap không tràn, popup không bị cắt.
2. Tab/mũi tên/Home/End/Escape ở filter; chọn cùng giá trị không gửi lại ngoài hành vi cũ, đổi lọc về trang đầu như cũ.
3. Hover/focus/Escape tooltip, action disabled; click icon/tooltip không mở nhầm chi tiết hàng.
4. Cuộn ngang: cột thao tác vẫn ghim, header/icon căn giữa, gradient phân cách còn hiện; numeric columns vẫn căn phải.
5. Sửa khoa/phòng/nhân viên/dịch vụ, switch trạng thái, thêm thuốc/chỉnh tồn, chỉnh chỉ số, sửa/duyệt/ẩn/xóa bài và trả focus khi đóng modal. Không thực hiện thay đổi dữ liệu thật trong phiên kiểm tra source.
6. Kiểm tra mobile/tablet cho shared UI, đặc biệt xuống dòng toolbar và tooltip gần mép; mobile không phải mục tiêu thao tác chính của admin.
- Kết quả đợt đồng bộ: ESLint các file code thay đổi đạt; TypeScript toàn dự án (--noEmit --incremental false) đạt; git diff --check đạt. Đã review callback/điều kiện, không đổi API/lọc/phân quyền; chưa chạy browser, keyboard thực tế hoặc luồng ghi dữ liệu backend. Chưa commit/push; chờ nghiệm thu giao diện.


### Phụ lục — Đồng bộ bảng/dropdown bệnh nhân

Theo yêu cầu tiếp tục dùng frontend-design + ui-ux-pro-max, kiểm tra và đồng bộ phân hệ bệnh nhân. Đây là triển khai từ source, chưa xác minh bằng screenshot hoặc browser desktop/mobile.

- Lịch khám: thay native select hồ sơ bằng list filter shared (AdminListFilter chỉ bọc DropdownMenu/DropdownOptions, không mang CSS workspace admin). Giữ ALL/SELF/id người thân, tên/quan hệ, selectedProfile và logic lọc; bỏ overflow-hidden của panel để popup không bị cắt.
- Hóa đơn: dropdown trạng thái có mặc định Tất cả trạng thái, inline label khi chọn; giữ setFilter/reset trang và nút mở/xóa filter. Search44px, chữ16px trên mobile/14px desktop, không đổi việc lọc trực tiếp theo onChange.
- Lịch sử thanh toán: dropdown phương thức dùng shared, giữ nhãn/phương thức và reset trang. Tab trạng thái và nút biên lai có vùng bấm ít nhất44px. Giữ scope theo hồ sơ, tổng tiền, sort, status, điều kiện chỉ xem biên lai khi SUCCESS.
- CLS: hai dropdown Loại dịch vụ/Trạng thái dùng shared, mobile xếp dọc, giữ mở nhóm theo lựa chọn, URL initialGroup/initialStatus và reset. Mặc định Tất cả dịch vụ/Tất cả trạng thái.
- BookingSearchSelect: tái sử dụng DropdownResults/DropdownOption cho surface/option; giữ generic id, matchesQuery (tìm có/không dấu theo caller), description/address, callback, focus/Escape và max-height kết quả. Tăng search touch target44px; input mobile16px để hạn chế tự zoom trên iOS. Không đổi các modal chọn cơ sở/bác sĩ riêng.
- Bảng hóa đơn/lịch sử/chi tiết: body14px, header12px; giữ caption/scope, numeric alignment, phép tính tiền, cột sticky, visibleRows5.5, page-size và pagination. Thêm nhãn Chi tiết cạnh Eye ở hóa đơn, không dùng nút36px của admin cho mobile bệnh nhân. Sửa hướng dẫn cũ còn nhắc link mã hóa đơn đã bị bỏ.
- PatientProfileSelector đã dùng DropdownMenu/DropdownOption; ServiceResultViewer có bảng text14px/scroll region; bảng Vnpay đã text14px; PatientClsOrders là danh sách trong scroll region. Giữ các phần đang đáp ứng. Bản in kết quả không sửa typography.
- Select giới tính/quan hệ/dị ứng trong form vẫn native để giữ name/required/FormData/validation; không thay đồng loạt bằng filter menu. Lịch khám vẫn là card responsive, không đổi sang bảng.

File sửa: PatientAppointmentsPage.tsx; PatientPaymentsPage.tsx; components/PaymentHistory.tsx, InvoiceTable.tsx, InvoiceDetail.tsx của patient-payments; ClinicalServiceList.tsx; booking/workflow/BookingSearchSelect.tsx. Không đổi API/business/routing/quyền, không thêm dependency.

Kiểm tra thủ công cần nghiệm thu:
1. Mobile375/390px và desktop1366/1440px, zoom100%: filter không tràn, menu không bị cắt, tên người thân dài đọc được trong options; toolbar xuống dòng, bảng cuộn riêng và action44px vẫn thấy khi cuộn.
2. Tab/Enter/Space/mũi tên/Home/End/Escape ở dropdown filter; mở/đóng và trả focus; lựa chọn trùng/ALL và reset bộ lọc.
3. Hồ sơ ALL/SELF/người thân, hóa đơn tất cả/chưa trả/đã trả/hủy, phương thức thanh toán, trạng thái CLS và mở nhóm; tổng số và phân trang không đổi ngoài điều kiện lọc cũ.
4. Đặt khám: search rỗng/có dấu/không dấu/không khớp theo matchesQuery, chọn lại/chọn mới, mô tả cơ sở dài và scroll danh sách. Không mất lựa chọn khi đóng menu.
5. Hóa đơn/biên lai: link đúng invoice/profile/encounter/appointment, chỉ giao dịch SUCCESS có biên lai, các tổng tiền/BHYT và nút thanh toán giữ nguyên.
- Kết quả phụ lục bệnh nhân: ESLint7 file và TypeScript toàn dự án đạt; git diff --check đạt, đã review diff các callback/tính tiền/giá trị lọc. Chưa chạy browser/keyboard thực tế/mobile hoặc giao dịch backend. Không commit/push, chờ nghiệm thu.


### Bệnh nhân — Cột thao tác chỉ icon và dropdown hồ sơ thống nhất

- Đã rà các bảng thuộc patient-appointments/payments/results/profile/family: cột Thao tác nằm ở InvoiceTable và PaymentHistory. Bỏ chữ Chi tiết ở InvoiceTable, chỉ còn Eye20px; PaymentHistory đã chỉ có FileCheck2. Giữ aria-label, link/callback và vùng bấm44px. Các nút có chữ trong card/form không phải cột Thao tác nên giữ nhãn nghiệp vụ.
- Tách đúng phần combobox của BookingTargetSelector thành shared PatientProfileDropdown; giữ listbox, active option, Arrow/Home/End/Enter/Space/Escape, focus ở trigger, scroll active và đóng ngoài/blur. Dropdown chỉ render name + relationship; API UI của component mới không nhận CCCD.
- BookingTargetSelector trở thành adapter BookingTarget → shared choice, giữ callback target gốc. Dùng cho cả BookingPage và ServiceBookingFlow.
- PatientProfileSelector dùng cùng dropdown ở compact và thường, loại bỏ native select và CCCD khỏi cả lựa chọn/tóm tắt bộ chọn; vẫn giữ loading/error/retry, khóa khi chỉ1 hồ sơ và link quản lý gia đình theo điều kiện cũ. nationalId trong type cũ giữ để tương thích caller, không render.
- PatientAppointmentsPage dùng chung dropdown; giữ ALL/SELF/id, Toàn bộ gia đình và logic lọc hiện tại. Thanh toán và kết quả dùng shared qua PatientProfileSelector.
- File: PatientProfileDropdown.tsx mới; PatientProfileSelector.tsx; BookingTargetSelector.tsx; PatientAppointmentsPage.tsx; InvoiceTable.tsx; PatientPaymentsPage.tsx (hướng dẫn icon).
- Nghiệm thu còn lại: mobile375/390, desktop100%, tên dài,0/1/nhiều hồ sơ, tự thân/người thân/ALL, lỗi/tải hồ sơ, bàn phím, đóng ngoài và chọn hồ sơ không đổi quy trình; không có CCCD trong dropdown; cột action chỉ icon và link đúng. Chưa xác minh browser hoặc thao tác backend.
- Kết quả cột action/profile dropdown: ESLint các file sửa, TypeScript toàn dự án và git diff --check đều đạt. Đã kiểm tra các nơi dùng shared bằng source; chưa xác minh trực quan/keyboard runtime. Không commit/push.


### Đồng bộ container — Nhóm lễ tân đã duyệt

- ReceptionLiveScreen: đăng ký tại quầy, check-in và phân chuyên khoa đều dùng AdminListPanel với h1/description/icon trong header. Hai trang bảng lịch hẹn/viện phí không thêm wrapper thứ hai.
- Shared AdminPanelBody mới trong AdminListPanel.tsx chỉ chuẩn hóa padding/spacing vùng form/workflow, không đổi mặc định các panel hiện có. Không tạo design system mới.
- ReceptionRegistration: tìm/tạo hồ sơ là section trong panel, bỏ viền/nền/padding card lặp; giữ tabs, form max-w-3xl, validation, bản nháp, modal đổi bệnh nhân và toast.
- ReceptionBooking: thông tin bệnh nhân, chọn khoa và xác nhận dùng section/đường phân cách thay card địa phương. Các bước booking shared giữ nguyên để không ảnh hưởng bệnh nhân; không đổi lựa chọn/mode/slot/API.
- ReceptionAppointments: bỏ card lồng ở tra cứu và danh sách chờ; bỏ tiêu đề danh sách lặp; chi tiết lịch check-in dùng đường phân cách. Tra cứu/chi tiết/kết quả cùng wrapper max-w-5xl. Giữ kết quả tiếp nhận màu trạng thái và các modal/nhánh detailOnly/pending như trước.
- Không bật contained cho workflow: vẫn cuộn trang tự nhiên. Dropdown được phép hiện ngoài panel; không sửa layout/admin/superadmin trong đợt này.
- File sửa: ReceptionLiveScreen.tsx, ReceptionRegistration.tsx, ReceptionBooking.tsx, ReceptionAppointments.tsx, shared admin-table/AdminListPanel.tsx; tài liệu này.
- Nghiệm thu desktop100%: mỗi trang1 panel chính/1 h1, không card trắng chồng card ở tìm/tạo/tra cứu; form gọn, kết quả check-in cùng trục; dropdown không bị cắt; cuộn đến slot/xác nhận vẫn đúng. Thử tìm/tạo/đổi bệnh nhân, đặt khám, camera/ảnh/mã, kết quả tiếp nhận, phân khoa và popup mở từ bảng lịch hẹn. Chưa chạy browser/keyboard/backend trong phiên này.
- Kiểm tra nhóm container lễ tân: ESLint5 file không lỗi/cảnh báo, TypeScript toàn dự án và git diff --check đạt. Review source: giữ callbacks/state/API/nhánh popup; chưa kiểm tra thực tế nên cần nghiệm thu trước đợt admin/superadmin. Không commit/push.


### Loading, chiều rộng cột và tooltip — lễ tân/admin bệnh viện/superadmin

- Skill: không có frontend-anthropic trong các thư mục skill đã kiểm tra; áp dụng frontend-design và ui-ux-pro-max hiện có theo thông báo trong chat.
- Giữ sidebar/header ở bước bootstrap: SystemAdminPage, FacilityAdminPage và ReceptionScreen/LiveScreen không còn trả spinner toàn màn hình. Chỉ vùng nội dung hiển thị trạng thái tải; không dựng form/table có dữ liệu trước khi hoàn thành guard hiện tại.
- Rà cả route Suspense: fallback admin/system dùng client screen có shell; facility và ba route reception dùng pending shell có sidebar/header, không gọi useSearchParams trong fallback. Không sửa nghiệp vụ/auth/quyền API.
- Shared AdminListToolbar thêm disabled opt-in: fieldset disabled + inert khóa mouse/keyboard ở search, dropdown, date và submit khi tải bảng, vẫn giữ toolbar hiển thị. Áp dụng resource admin, thuốc, bài viết, chỉ số, superadmin resource/log và danh sách lịch hẹn/hóa đơn lễ tân.
- Danh sách tải lại dùng loading trong scroll/table region; chuyển thông báo tải bài viết/chỉ số vào vùng bảng; nhật ký không hiển thị dòng cũ khi loading. WorkSchedulePage đã giữ toolbar disabled và loading trong panel lịch nên không sửa.
- Bước xác thực/bootstrap ban đầu hiển thị pending content panel, chưa có bộ lọc dữ liệu thật cho đến khi guard/bootstrap hoàn tất. Tải dữ liệu danh sách sau đó giữ nguyên header/toolbar và giới hạn loading tại bảng.
- AdminTableColumns thêm fixedLastColumn opt-in: các cột dữ liệu chia phần rộng dư, cột cuối giữ đúng px. Áp dụng bảng stickyActions ở admin/superadmin/lễ tân. Superadmin action80px cho1 icon,108px cho2,152px cho3; admin edit+switch120px,1 icon80px. Không cố định cột cuối của bảng không có action, không sửa bảng tiền tệ patient.
- AdminTableAction thêm tooltip riêng với aria-label: tooltip edit chỉ Chỉnh sửa, Eye Xem chi tiết, tiếp nhận Check-in; aria-label vẫn kèm tên/mã và lý do disabled. Các action khác giữ tên thật như Xóa, Cấp tài khoản, Ẩn bài/Duyệt đăng; không đổi nhầm thành Chỉnh sửa. Giữ tooltip portal đang có trong workspace.
- Không đổi query/payload/filter/page-size, handler toggle/check-in hoặc phân quyền. Không sửa các thay đổi ngoài phạm vi có sẵn.
- Cần nghiệm thu browser desktop100%: tải chậm/reload/chuyển trang/phân trang/filter ở3 phân hệ, sidebar không biến mất, loading đúng vùng; search/dropdown không tương tác bằng chuột/Tab trong lúc tải rồi phục hồi khi thành công/lỗi; cột action không giãn khi màn hình rộng và cuộn ngang vẫn ghim; hover/focus tooltip đúng nội dung ngắn. Chưa chạy browser/throttle/backend trong phiên này.
- Kết quả kiểm tra: ESLint các file thay đổi đạt, TypeScript toàn dự án đạt, git diff --check đạt. Lần lint rộng có1 warning ShieldCheck không dùng ở SystemOverview.tsx có sẵn/ngoài phạm vi, không sửa. Review source các nhánh auth, bootstrap, disabled và callbacks; chưa có kiểm thử browser/slow-network hoặc backend thực tế. Không commit/push.

- Sửa regression xuống dòng cột action superadmin: đã giảm col xuống108px nhưng thiếu compactActions nên padding40px chỉ còn68px cho2 nút+gap80px. Bật compactActions, nowrap header/nhóm nút, padding24px tổng; loại bảng compact khỏi các override mobile160px/wrap cũ. 1 nút cần60px trong80px;2 nút cần104px trong108px;3 nút cần148px trong152px. Chưa xác minh browser.


## Chuẩn kích thước 80% và bộ lọc nâng cao — đã duyệt 30/11/2026

### Mục tiêu và phạm vi hiện tại

Người dùng đã duyệt kích cỡ của **Danh sách lịch hẹn lễ tân** sau khi thu nhỏ khối nội dung xuống 80%. Đây là mẫu tham chiếu kích thước để teammate/AI đọc và tái sử dụng khi có yêu cầu chuẩn hóa các màn khác.

- Code tham chiếu: `src/features/reception/components/ReceptionAppointmentList.tsx`, prop `className="overflow-visible [zoom:0.8]"` trên `AdminListPanel`.
- Mức 80% là **CSS zoom của panel**, không phải chiều rộng panel bằng 80% và không phải thay đổi cài đặt zoom trình duyệt.
- Đánh giá mẫu khi zoom trình duyệt ở **100%**. Kích thước hiển thị trong bảng dưới là quy đổi từ CSS pixel gốc, giả định root font mặc định 16 px; trình duyệt có thể làm tròn khi render.
- Chỉ panel Danh sách lịch hẹn đang áp dụng mức thu nhỏ này. Không suy ra các màn lễ tân khác hoặc các phân hệ khác đã được thu nhỏ.
- Sidebar, header workspace, dialog chi tiết và tooltip được render ngoài panel chưa theo tỉ lệ 80%. Không tự mở rộng zoom sang các phần này.
- Người dùng muốn dùng mẫu làm cơ sở cho admin bệnh viện, superadmin, bác sĩ và kỹ thuật viên. **Tài liệu này chỉ ghi lại mẫu; không tự cấp phạm vi chỉnh sửa các phân hệ đó.** Khi có yêu cầu triển khai cụ thể, áp dụng đúng màn và vùng giao diện được yêu cầu; không đổi mặc định shared component khiến workspace khác bị thu nhỏ theo.
- **Chỉ giao diện bệnh nhân cần tối ưu mobile.** Lễ tân, admin bệnh viện, superadmin, bác sĩ và kỹ thuật viên tập trung desktop; không triển khai thêm giao diện mobile riêng trong công việc này.
- Tiếp tục giữ nguyên nghiệp vụ, API contract, enum, quyền thao tác, page size và routing.

### Bảng kích thước chuẩn

| Thành phần | CSS gốc trước scale | Hiển thị tương đương ở 80% |
| --- | --- | --- |
| Tiêu đề panel | 18 px, font weight 800 | 14.4 px |
| Chữ nội dung, dữ liệu bảng | 14 px | 11.2 px |
| Tiêu đề cột | 12 px, font weight 600 | 9.6 px |
| Chữ phụ / chú thích | 12 px | 9.6 px |
| Chiều cao searchbar, dropdown, DateInput | 44 px | 35.2 px |
| Nút mở bộ lọc nâng cao | 44 × 44 px | 35.2 × 35.2 px |
| Nút thao tác trong bảng | 36 × 36 px | 28.8 × 28.8 px |
| Icon thao tác | 20 px | 16 px |
| Icon tìm kiếm | 16 px | 12.8 px |
| Chiều cao badge lịch hẹn | 26 px | 20.8 px |
| Chữ badge | 12 px, font weight 600 | 9.6 px |
| Padding ngang badge | 10 px mỗi phía | 8 px mỗi phía |
| Padding dọc ô dữ liệu | 14 px mỗi phía | 11.2 px mỗi phía |
| Padding ngang ô dữ liệu thông thường | 16 px mỗi phía | 12.8 px mỗi phía |
| Padding trên header lịch hẹn | 16 px (`pt-4`) | 12.8 px |
| Padding dưới header lịch hẹn | 8 px (`pb-2`) | 6.4 px |
| Padding trên wrapper bảng | 0 px | 0 px |
| Khoảng cách bảng → pagination | 16 px (`mt-4`) | 12.8 px |
| Padding ngang header desktop | 24 px mỗi phía | 19.2 px mỗi phía |
| Khoảng cách giữa các hàng header | 12 px | 9.6 px |
| Khoảng cách giữa các control trong toolbar | 8 px | 6.4 px |
| Bo góc panel trắng bên ngoài | 16 px | 12.8 px |
| Bo góc khung bảng và pagination | 0 px | 0 px |
| Bo góc input, dropdown, button | 8 px | 6.4 px |
| Border | 1 px | 0.8 px |
| Focus outline | 2 px | 1.6 px |
| Chiều rộng panel lọc nâng cao | Tối đa 400 px | Tối đa 320 px |
| Padding panel lọc nâng cao | 20 px mỗi phía | 16 px mỗi phía |
| Khoảng cách dọc giữa các filter | 16 px | 12.8 px |

Lưu ý:

- Font weight, bảng màu và nội dung nhãn giữ nguyên khi scale.
- Badge vẫn dùng `rounded-full`; không quy đổi thành bo góc cố định.
- Chiều cao dòng bảng phụ thuộc nội dung và padding, không có chiều cao cố định cho mọi dòng.
- Một số ô dùng padding ngang 20 px hoặc padding riêng cho cột thao tác. Giữ quy tắc của shared table, không ép tất cả ô thành cùng một padding.
- Các số ở cột 80% là **kết quả hiển thị**, không phải bộ token mới để thay vào code đang có `zoom:0.8`. Nếu vừa đổi 44 px thành 35.2 px vừa giữ zoom 0.8, giao diện sẽ bị thu nhỏ hai lần.
- Khi zoom trình duyệt cũng ở 80%, panel sẽ còn khoảng 64% so với kích cỡ gốc. Không dùng trạng thái này để nghiệm thu mẫu 80%.

### Bố cục tìm kiếm và bộ lọc nâng cao

- Tiêu đề và toolbar nằm trong cùng header flex của `AdminListPanel`, sử dụng `headerContent`.
- Không có đường phân cách, nền riêng hoặc khoảng trống lớn giữa tiêu đề và vùng tìm kiếm. Riêng Danh sách lịch hẹn, bỏ cả đường phân cách giữa header và vùng bảng bằng `headerDivider={false}`.
- Dùng `AdminListToolbar compact` với `className="min-w-0 basis-full border-0 bg-transparent p-0 sm:px-0"`.
- `AutoSearchBar` dùng `className="min-w-0 flex-1"`: chiếm toàn bộ chiều ngang còn lại. Riêng danh sách lịch hẹn, ô Ngày khám rộng 176 px gốc (140.8 px ở scale 80%) nằm sau searchbar và trước nút Filter, cùng hàng và cùng chiều cao. Các dropdown còn lại nằm trong panel nâng cao.
- Không có nút “Tìm kiếm”. Dùng debounce 300 ms và xử lý IME/Enter có sẵn của `AutoSearchBar`.
- Dùng `src/features/reception/components/ReceptionAdvancedFilters.tsx` cho panel lọc ở các danh sách lễ tân đang áp dụng mẫu. Panel dùng native popover để không bị cắt bởi vùng cuộn bảng.
- Panel mở cạnh nút Filter, căn về bên phải; tự chọn vị trí trên/dưới phù hợp vùng nhìn thấy. Có tiêu đề, nút đóng, các filter với label phía trên và nút “Đặt lại”.
- Lựa chọn filter tự áp dụng ngay, không có nút gửi tìm kiếm trong panel. Đổi filter hoặc từ khóa đưa phân trang về trang đầu, giữ nguyên page size.
- Nút Filter hiển thị số lựa chọn khác mặc định. Panel mở hoặc có filter khác mặc định dùng màu blue để nhận biết.
- Lịch hẹn: **Ngày khám nằm ngoài panel**, cùng cấp với searchbar và nút Bộ lọc nâng cao; mặc định là `bookingToday()`. Panel chứa **trạng thái, ca khám, hình thức**. “Đặt lại” trong panel chỉ xóa ba filter nâng cao, giữ ngày khám và từ khóa tìm kiếm. Số báo trên nút Filter chỉ đếm ba filter nâng cao. Không lặp lại dòng chú thích ngày dưới toolbar; lỗi ngày hiển thị ngay dưới hàng control.
- Hóa đơn: gom filter **trạng thái hóa đơn** vào panel. “Đặt lại” trả về tất cả trạng thái, không xóa từ khóa.
- Các màn chỉ có tìm kiếm, chưa có filter được API hỗ trợ, không tự thêm filter giả hoặc suy diễn nghiệp vụ mới.
- Dropdown trong panel tái sử dụng `AdminListFilter stackedLabel` và các component dropdown có sẵn. Trường ngày dùng `DateInput`; validation ở gần trường.
- Hover làm viền rõ hơn; focus bàn phím phải nhìn thấy. Escape đóng panel, nút đóng trả focus về trigger; dropdown con xử lý Escape của chính nó trước.

### Scale và vị trí các lớp nổi

`ReceptionAdvancedFilters.position()` đã xử lý zoom: tỉ lệ được đo từ `getBoundingClientRect().width / offsetWidth` của trigger. Tọa độ viewport và kích thước giới hạn được quy đổi theo tỉ lệ đó khi đặt panel.

Khi tái sử dụng mẫu:

1. Chỉ đặt scale một lần ở panel hoặc vùng nội dung được yêu cầu.
2. Kiểm tra dropdown/popover/calendar có kế thừa scale hay được render qua portal ngoài vùng scale.
3. Không lấy tọa độ đã scale rồi gán thẳng cho một lớp vẫn chịu scale lần nữa; điều này làm panel bị lệch vị trí.
4. Tooltip và modal qua portal phải được kiểm tra riêng; không mặc định chúng đã có kích cỡ 80% chỉ vì nút mở nằm trong panel.
5. Không thay đổi kích thước mặc định của shared component để đạt hiệu ứng thu nhỏ ở một màn. Dùng class hoặc tùy chọn tường minh theo phạm vi.

### Bảng, thao tác và trạng thái cần giữ

- Dòng bản ghi dùng `AdminDetailRow`: click ô dữ liệu hoặc Enter/Space mở chi tiết. Nút/link/control trong dòng giữ hành động riêng, không đồng thời mở chi tiết.
- Cột thao tác dùng icon, tooltip chỉ có tên hành động: **Chỉnh sửa**, **Check-in**, **Xem chi tiết**, **Xóa**… Không ghép tên bệnh nhân, mã hoặc thông tin bản ghi vào tooltip.
- Giữ `stickyActions`, accessible label của vùng cuộn, phân trang shared, trạng thái loading/error/empty/disabled và ký hiệu `-` cho ô thiếu dữ liệu.
- Badge lịch hẹn dùng `AppointmentStatusBadge` và mapping chung: Amber chờ phân chuyên khoa, Blue đã đặt lịch, Violet đã check-in, Emerald hoàn thành, Red đã hủy, Slate vắng mặt. Kiểu hiển thị lấy từ `StatusBadge`: pill, nền nhạt, chữ đậm, không có viền hoặc bóng mặc định.
- Không có nút Làm mới ở admin bệnh viện và superadmin. Quy định này không đồng nghĩa bỏ hành động cập nhật trạng thái thanh toán hoặc nút Thử lại khi lỗi.
- Dashboard tổng quan tiếp tục nằm ngoài đợt chuẩn hóa bố cục danh sách, trừ thay đổi riêng được người dùng yêu cầu.

### Checklist cho teammate / AI triển khai

- [ ] Đọc AGENTS.md, tài liệu này và `docs/mau-giao-dien-danh-sach-lich-hen.md`; ưu tiên quy định styling hiện hành tại mục này khi khác với ghi chép lịch sử.
- [ ] Xác định đúng màn và vùng áp dụng; không tự scale cả workspace/sidebar/dialog hoặc phân hệ khác.
- [ ] Trình duyệt ở zoom 100%, panel scale 80%, không thu nhỏ hai lần.
- [ ] Searchbar tràn phần chiều ngang còn lại; Ngày khám nằm sau searchbar, nút Filter bên phải. Trạng thái/Ca khám/Hình thức nằm trong panel nâng cao.
- [ ] Tự tìm/lọc, reset đúng mặc định, quay về trang đầu và giữ page size; không đổi API/business.
- [ ] Popover căn đúng nút ở mức scale 80%; không bị cắt khi mở dropdown hoặc cuộn trang.
- [ ] Kiểm tra click dòng, nút thao tác độc lập, tooltip ngắn, bàn phím, focus và validation.
- [ ] Kiểm tra desktop 1366×768, 1440×900 hoặc 1920×1080 phù hợp màn thực tế; chỉ giao diện bệnh nhân cần kiểm tra mobile.
- [ ] Chạy ESLint, TypeScript và `git diff --check` khi sửa code; báo rõ phần chỉ kiểm tra với dữ liệu mẫu và phần chưa kiểm thử backend thực tế.

Trạng thái kiểm chứng: đã kiểm tra giao diện danh sách/filter với dữ liệu mẫu trên desktop; mẫu panel scale 80% đã được kiểm tra vị trí popover trong trình duyệt. Chưa coi đây là kiểm thử end-to-end bằng tài khoản thật cho mọi phân hệ. Việc cập nhật mục này chỉ thay đổi tài liệu.


### Dropdown trong bộ lọc nâng cao — tránh cuộn lồng nhau

- Nguyên nhân lỗi cũ: danh sách lựa chọn dùng `position: absolute` bên trong panel `overflow-y: auto`, làm tăng vùng cuộn của popup cha hoặc bị cắt ở mép popup. Chỉ tăng `z-index` không giải quyết được clipping/overflow.
- Giải pháp hiện hành: `DropdownMenu` có tùy chọn `floatingResults` (mặc định `false`); `AdminListFilter` chuyển tiếp tùy chọn này. Chỉ bật tại các filter trong `ReceptionAdvancedFilters` của danh sách lịch hẹn và hóa đơn lễ tân.
- Dùng `<AdminListFilter floatingResults stackedLabel ... />`. Danh sách lựa chọn dùng native popover ở top layer, neo theo ô dropdown và có chiều cao giới hạn/vùng cuộn riêng; không làm tăng chiều cao hoặc tạo scrollbar mới cho panel cha.
- Vẫn giữ vùng cuộn của panel cha khi chính số lượng trường lọc vượt chiều cao viewport. Không bỏ giới hạn chiều cao popup để che lỗi.
- Tọa độ lớp nổi có xử lý CSS zoom 80%, đổi vị trí theo resize/scroll, tự mở lên trên nếu thiếu chỗ phía dưới.
- Giữ DOM và keyboard model của dropdown chung: mũi tên/Home/End, chọn giá trị, focus lại trigger, click ngoài và Escape. Escape đóng dropdown con trước, panel nâng cao vẫn mở.
- Không bật `floatingResults` mặc định cho toàn hệ thống, không sửa logic lọc hoặc API. Kiểm tra mẫu: popup cha giữ nguyên `clientHeight`/`scrollHeight` khi mở dropdown; chỉ danh sách lựa chọn cuộn.


### Layout trigger dropdown trong bộ lọc nâng cao

- Lỗi chevron nằm giữa xuất phát từ giới hạn `sm:max-w-60` của text trong `DropdownMenu` và wrapper `sm:w-44` ở `AdminListFilter`; `DropdownOptions` chỉ dựng danh sách lựa chọn, không phải trigger.
- Với `floatingResults`, wrapper và trigger rộng 100%; trigger cao 44 px gốc, dùng flex/items-center/justify-between, padding ngang 12 px mỗi phía.
- Text dùng min-w-0/flex-1/truncate, căn trái; bỏ giới hạn max-width cũ. Chevron 16 px gốc, shrink-0, căn giữa dọc và sát padding phải.
- Chevron xoay từ 0 độ (đóng, hướng xuống) sang 180 độ (mở, hướng lên), transition-transform 200 ms ease-out. Tắt transition khi prefers-reduced-motion; vẫn thể hiện hướng theo trạng thái mở/đóng.
- Sửa tại shared DropdownMenu/AdminListFilter theo tùy chọn floatingResults, không ghi đè từng trang và không thay mặc định các dropdown ngoài phạm vi. Không đổi options, callbacks hoặc nghiệp vụ lọc.


### Căn lề ngang khối bảng lịch hẹn

- Header và wrapper ngoài của khối bảng dùng cùng `px-5 sm:px-6` (20 px gốc, desktop 24 px gốc). Toolbar trong header không có padding ngang riêng.
- Không dùng `mx-8` cho bảng: khoảng lề 32 px này làm bảng thụt sâu hơn header/searchbar. Không dùng negative margin hoặc tọa độ để bù.
- Wrapper ngoài dùng `px-5 pb-4 sm:px-6`, không có padding trên. Khối trong chỉ chứa AdminTable, giữ border và overflow-hidden nhưng **không bo góc**. Pagination là phần tử cùng cấp ngay sau khung bảng, không nằm trong khung border/overflow-hidden. Không cộng thêm padding ngang vào vùng cuộn bảng.
- Giữ nguyên padding trong th/td, sticky header, stickyActions, kích thước cột và cơ chế cuộn. Không đổi mặc định shared component vì nguyên nhân nằm ở wrapper riêng của màn lịch hẹn.


### Header gọn, khung bảng vuông và pagination tách riêng — chuẩn hiện hành

Các quy định dưới đây đã được áp dụng riêng tại `src/features/reception/components/ReceptionAppointmentList.tsx`. Không tự thay đổi mặc định của mọi panel/bảng trong hệ thống khi tái sử dụng mẫu.

#### Header và khoảng cách đến bảng

- Truyền `headerDivider={false}` vào `AdminListPanel` để bỏ đường phân cách dưới header. Không xóa border ngoài của panel hoặc border của khung bảng để xử lý đường này.
- Truyền `compactHeaderBottom` để giảm padding dưới header mà giữ nguyên padding trên.
- Với `headerContent`: dùng `gap-3 pt-4 pb-2` thay cho `gap-3 py-4`.
- Không có `headerContent`: khi bật tùy chọn, dùng `gap-4 pt-5 pb-3` thay cho `gap-4 py-5`.
- `gap-3`/`gap-4` chỉ điều khiển khoảng cách giữa các hàng/thành phần trong header flex; không phải khoảng cách từ header đến bảng.
- Lỗi khoảng trống cũ do padding dưới header 16 px cộng padding trên wrapper bảng 16 px, tổng 32 px. Chuẩn mới: header dưới 8 px + wrapper trên 0 px = **8 px gốc, hiển thị 6.4 px ở scale 80%**.
- Wrapper vùng bảng dùng `px-5 pb-4 sm:px-6`, không dùng `py-4` hoặc thêm `pt-*` gây cộng dồn.
- Shared `AdminListPanel.tsx` giữ mặc định `headerDivider = true`, `compactHeaderBottom = false`; chỉ các màn bật tùy chọn mới thay đổi.

#### Khung bảng không bo góc

- Khung bao trực tiếp AdminTable dùng `overflow-hidden border border-slate-200`, không có `rounded-xl`, `rounded-lg` hoặc bo góc khác.
- Pagination dùng `rounded-none`.
- Panel trắng lớn bên ngoài vẫn giữ `rounded-2xl`; input, button, dropdown và badge giữ bo góc hiện có.
- `src/shared/components/scrollable-table.css` không định nghĩa border radius. Nếu nhìn thấy bảng còn bo góc, kiểm tra wrapper/class của caller trước; không thêm CSS toàn hệ thống để che bo góc của phần tử cha.

#### Pagination là footer độc lập

- Đặt `DataTablePagination` **ngoài khung border/overflow-hidden của bảng**, cùng cấp với khung đó trong wrapper chung.
- Chỉ vùng AdminTable/ScrollableTable cuộn ngang và dọc. Pagination không đi theo cuộn bảng và không đặt bên trong table/tbody.
- Khoảng cách phía trên pagination: `mt-4` = 16 px gốc, hiển thị 12.8 px ở scale 80%.
- Dùng `className="mt-4 rounded-none border-t-0 px-0! py-0!"` để bỏ border trên và padding riêng của pagination. Các override padding là tường minh vì DataTablePagination đang nối className, không dùng twMerge.
- Hai mép ngoài của pagination, khung bảng và toolbar phải thẳng hàng. Không dùng negative margin hoặc hardcode tọa độ để căn.
- Bên trái: khoảng bản ghi đang hiển thị / tổng bản ghi. Bên phải: chuyển trang và chọn số dòng mỗi trang, giữ component shared.
- Giữ page size, tổng số, callback chuyển trang, callback chọn page size và điều kiện disabled/loading hiện có. Đổi filter/từ khóa vẫn về trang đầu.

Cấu trúc JSX tham chiếu (lược bỏ dữ liệu và callback):

```tsx
<AdminListPanel
  title="Danh sách lịch hẹn"
  className="overflow-visible [zoom:0.8]"
  headerDivider={false}
  compactHeaderBottom
  headerContent={
    <AdminListToolbar
      compact
      className="min-w-0 basis-full border-0 bg-transparent p-0 sm:px-0"
    >
      {/* AutoSearchBar flex-1 → DateInput w-44 → ReceptionAdvancedFilters */}
    </AdminListToolbar>
  }
>
  <div className="flex min-h-0 min-w-0 flex-1 flex-col px-5 pb-4 sm:px-6">
    <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden border border-slate-200">
      <AdminTable stickyActions label="Bảng lịch hẹn của cơ sở">
        {/* Giữ table, colgroup, thead, tbody và padding ô hiện có. */}
      </AdminTable>
    </div>
    {/* DataTablePagination với dữ liệu/callback hiện có và className:
        mt-4 rounded-none border-t-0 px-0! py-0! */}
  </div>
</AdminListPanel>
```

#### Đường phân cách dòng và hover: vị trí chỉnh, chưa chuẩn hóa toàn hệ thống

- Danh sách lịch hẹn hiện dùng `divide-y divide-slate-200` ở tbody. Tăng/giảm sắc độ qua `divide-slate-*`; chỉ dùng `divide-y-2` khi có yêu cầu tăng độ dày đường kẻ, không nhầm độ đậm màu với độ dày.
- Màu hover đang đến từ class tại caller và mặc định của `AdminDetailRow.tsx`. Cột sticky có background hover riêng trong `scrollable-table.css`.
- **Chưa triển khai đồng nhất hover toàn hệ thống.** Hướng tập trung đã trao đổi: gắn class chung tại ScrollableTable, khai báo một biến màu hover trong scrollable-table.css, áp đồng màu cho các ô thường và ô sticky, rồi dọn các hover:bg-* riêng gây xung đột.
- Chỉ sửa admin-table.css sẽ không bao phủ bảng bệnh nhân hoặc các bảng không dùng AdminTable. Khi có yêu cầu triển khai toàn hệ thống, cần rà bảng chưa dùng ScrollableTable và phân biệt bảng thao tác với bảng báo cáo/in/màn hình gọi số.
- Không áp hiệu ứng hover lên dòng loading/empty/error hoặc dòng bị vô hiệu hóa một cách máy móc. Không đổi state nghiệp vụ hoặc dữ liệu khi hover.

#### Checklist bổ sung cho chuẩn layout mới

- [ ] Header lịch hẹn bật headerDivider={false} và compactHeaderBottom.
- [ ] Padding trên header giữ nguyên; không cộng padding trên wrapper bảng; khoảng cách header → bảng là 8 px gốc.
- [ ] Header/toolbar, khung bảng và pagination cùng lề ngang px-5 sm:px-6; không có mx-8 hoặc padding lồng gây lệch.
- [ ] Khung bảng và pagination vuông góc; panel ngoài vẫn giữ bo góc.
- [ ] Pagination ở ngoài khung cuộn/border của bảng, có khoảng cách mt-4, không border trên hoặc padding ngang riêng.
- [ ] Không đổi padding th/td, sticky header, stickyActions, colgroup, page size hoặc luồng API.
- [ ] Kiểm tra desktop ở browser zoom 100% với panel scale 80%; kiểm tra cuộn ngang và focus của phân trang.

Trạng thái: đã áp dụng các thay đổi layout trên và chạy ESLint/TypeScript cùng kiểm tra diff thành công. Không coi việc sửa tài liệu là xác nhận đã nghiệm thu mọi phân hệ hoặc đã triển khai hover chung toàn hệ thống.
