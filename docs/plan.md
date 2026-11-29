$frontend-design
$ui-ux-pro-max

Chuyển sang giai đoạn Frontend Improvement dựa trên ba báo cáo audit đã thực hiện:

- Technical & Design System Audit: AUD-01 đến AUD-06.
- Functional UX Audit: S-01 đến S-13.
- Visual Consistency Audit: V-01 đến V-10.

Không thực hiện lại toàn bộ quá trình audit.

## Phân công skill

- frontend-design: triển khai cải tiến giao diện, typography, layout, spacing và component.
- ui-ux-pro-max: đánh giá giải pháp, kiểm tra usability, accessibility và tính nhất quán sau khi triển khai.
- AGENTS.md và design system hiện tại là quy chuẩn chính của dự án.

## Kế hoạch triển khai

### Đợt 1 — Toast và phản hồi thao tác
AUD-01, S-01, S-04.

### Đợt 2 — Modal và dialog
S-02, S-03, V-05, V-10.

### Đợt 3 — Form và validation
S-06, S-07, S-11, V-07.

### Đợt 4 — Giao diện bệnh nhân
S-08, V-01, V-02, V-03.

### Đợt 5 — Giao diện quản trị
S-05, S-10, S-13, V-08.

### Đợt 6 — CSS và design token
AUD-02, AUD-03, AUD-04.

### Các vấn đề chưa triển khai
AUD-05, AUD-06, S-09, S-12, V-04, V-06, V-09.

Các vấn đề này cần xác minh thêm bằng giao diện thực tế, screenshot hoặc dữ liệu phù hợp.

## Quy trình thực hiện từng đợt

1. Đọc lại các file và component liên quan.
2. Xác minh vấn đề vẫn tồn tại trong phiên bản code hiện tại.
3. Xác định các file cần sửa và phạm vi ảnh hưởng.
4. Đề xuất giải pháp triển khai cụ thể.
5. Chờ tôi phê duyệt.
6. Triển khai đúng phạm vi được phê duyệt.
7. Kiểm tra các nơi sử dụng component bị ảnh hưởng.
8. Chạy lint, TypeScript type check và các kiểm thử liên quan.
9. Báo cáo kết quả, các file đã sửa và những nội dung cần kiểm tra thủ công.

## Ràng buộc

- Tuân thủ AGENTS.md.
- Ưu tiên tái sử dụng shared component.
- Không redesign toàn bộ hệ thống.
- Không thay đổi business logic, API contract, routing và phân quyền.
- Không thêm dependency.
- Không thay đổi code ngoài phạm vi được phê duyệt.
- Không tự ý sửa shared component nếu có thể giải quyết tại feature.
- Không ghi thông tin tài khoản hoặc mật khẩu vào log, storage hay lịch sử thông báo.
- Không đánh dấu hoàn thành kiểm thử giao diện nếu chưa thực sự xác minh.
- Không commit hoặc push code khi chưa được yêu cầu.

Bắt đầu bằng việc phân tích và lập phương án triển khai Đợt 1. Chưa chỉnh sửa code cho đến khi tôi phê duyệt phương án.

### Đợt 3 — S-11: đã được người dùng nghiệm thu

- Được người dùng phê duyệt triển khai riêng S-11.
- Chỉ sửa RegisterFormStep.tsx: thêm aria-invalid, aria-describedby và ID thông báo lỗi cho fullName, nationalId, phone, email, address, insuranceNo, password, confirmPassword. Giữ DateInput/ngày sinh đã có liên kết.
- Không đổi CSS, nội dung lỗi, validation, xử lý focus, onSubmit hoặc API; không sửa shared component.
- Đạt: ESLint file đã sửa, TypeScript toàn dự án (--noEmit --incremental false), review diff và diff --check.
- Chưa kiểm thử runtime/trình duyệt/screen reader. Kiểm tra thủ công: submit trống, email/CCCD sai, mật khẩu không khớp, ngày sinh sai; inspect ô lỗi có aria-invalid=true và aria-describedby trỏ đúng phần tử thông báo; sửa trường thì liên kết lỗi được bỏ theo state hiện có; giao diện và luồng đăng ký giữ nguyên.
- S-07 đã nghiệm thu; S-06 và V-07 chưa triển khai. S-11 đã được người dùng nghiệm thu.


- Người dùng xác nhận S-11 "done". Yêu cầu bổ sung: bỏ thanh bước 1–2–3 trên giao diện đăng ký. Đã bỏ import/render RegisterStepper trong RegisterPage.tsx; giữ nguyên luồng form, OTP và thành công. Chưa kiểm tra trình duyệt cho thay đổi này.


## Tiến độ hiện tại — tiếp tục sau S-11

- Đã nghiệm thu theo hội thoại: AUD-01, S-04, S-03, V-05, V-10, S-07, S-11. S-01 bỏ qua và S-02 chưa xử lý.
- Bổ sung theo yêu cầu: bỏ thanh bước 1–2–3 đăng ký; bỏ dòng Cổng đăng nhập MedConnect; tăng padding trang đăng nhập/đăng ký lên 48px mobile, 64px desktop. ESLint, TypeScript và diff check đạt ở lần triển khai; agent chưa kiểm tra trực quan các thay đổi bổ sung.
- Đợt 3 còn S-06 và V-07. Đề xuất tiếp theo: V-07, chỉ chuẩn hóa label form superadmin trong components/SystemEditorModal.tsx theo mẫu editor cơ sở; đang chờ phê duyệt, chưa sửa code.


### Đợt 3 — V-07: đã được người dùng nghiệm thu

- Người dùng duyệt V-07. Khi bắt đầu triển khai, components/SystemEditorModal.tsx đã có sẵn thay đổi đúng phạm vi trong working tree; agent giữ nguyên, không ghi đè hoặc nhận là thay đổi mới của lượt này.
- Field và label mật khẩu ban đầu dùng text-sm font-semibold text-slate-700, bỏ uppercase/tracking-wide. Không đổi input, payload, validation hoặc shared component.
- Đạt: review diff, ESLint file và TypeScript toàn dự án (--noEmit --incremental false), diff --check. Chưa kiểm tra giao diện trên trình duyệt.
- Nghiệm thu desktop: mở modal thêm/sửa danh mục và cấp tài khoản admin; kiểm tra label dễ đọc, không cắt/tràn, dấu bắt buộc và helper còn đủ. Chưa đánh dấu nghiệm thu.
- Phạm vi kiểm tra mới theo người dùng: bệnh nhân ưu tiên cả desktop/mobile; lễ tân và quản trị tập trung desktop, không yêu cầu kiểm thử mobile riêng. Không gỡ responsive hiện có.
- S-06 chưa triển khai; không tự chuyển issue tiếp theo.


- Người dùng xác nhận V-07 "done". Đợt 3 còn S-06; đang lập phương án chọn hoạt chất khi thêm/sửa thuốc, chưa sửa code, chờ phê duyệt.


### Đợt 3 — S-06: đã triển khai, chờ nghiệm thu desktop

- Được người dùng phê duyệt. Chỉ sửa components/SystemEditorModal.tsx, không sửa shared component/API/routing.
- Thay textarea cú pháp ID bằng các dòng SearchableDropdown + hàm lượng + Gỡ; có Thêm hoạt chất. Tên/ID/hàm lượng cũ khởi tạo từ chính thuốc, không phụ thuộc trang danh mục đã tải.
- Tìm tên qua searchIngredients hiện có: debounce 300ms, trang 20 mục, trước/sau, loading/empty/error/retry, bỏ qua response khi query đã đổi hoặc đóng dropdown.
- Payload ingredients giữ cấu trúc ingredientId/strength; ánh xạ theo các cặp input từng dòng. Lỗi thiếu hoạt chất nằm cạnh nhóm; focus dòng chưa chọn hoặc nút thêm khi rỗng. Không thêm quy tắc cấm trùng hoạt chất.
- Loại input hidden khỏi danh sách focus trong chính editor vì các dòng dùng hidden ID; đây là điều chỉnh liên quan trực tiếp, không đổi shared modal.
- Đạt: ESLint, TypeScript toàn dự án, review diff, diff --check. Kiểm tra thực thi buildPayload trích từ source đạt 5 trường hợp: payload thuốc cũ, hàm lượng tùy chọn, thứ tự dòng, danh sách rỗng, dòng chưa chọn. Các lỗi import/state trong lần kiểm tra đầu đã sửa, kiểm tra lại đạt.
- Chưa kiểm thử trình duyệt/API thực tế. Cần kiểm tra desktop: thêm thuốc nhiều hoạt chất; tìm tên không nằm trang đầu; sửa thuốc cũ ngoài trang danh mục; gỡ/thêm dòng và đối chiếu hàm lượng; không có kết quả; lỗi mạng/thử lại; gửi thiếu hoạt chất; lỗi lưu giữ dữ liệu; Tab/Escape và khóa thao tác khi gửi.
- S-07, S-11, V-07 đã nghiệm thu; S-06 chưa nghiệm thu. Chưa chuyển đợt tiếp theo.


### S-06 — Điều chỉnh picker theo phản hồi giao diện

- Người dùng yêu cầu giống Icd10Picker và khắc phục kết quả tìm làm modal dài ra. Đã chuyển sang một ô tìm chung, chọn để thêm hoạt chất vào danh sách; mỗi dòng chỉ có tên, hàm lượng và Gỡ. Bỏ dropdown inline trong từng dòng và nút thêm dòng trống.
- Tái sử dụng DropdownResults/DropdownOption như Icd10Picker; kết quả dạng overlay với maxHeight min(16rem, 30dvh), cuộn riêng, không tham gia chiều cao grid dòng. Có debounce, phân trang, lỗi/thử lại, Escape và ArrowDown; Enter trong ô tìm không gửi form.
- Chỉ sửa SystemEditorModal.tsx; payload và dữ liệu thành phần cũ giữ nguyên.
- Đạt ESLint, TypeScript, diff --check; đã rà source. Chưa xác minh trình duyệt, cần người dùng kiểm tra modal desktop với nhiều kết quả, chọn/gỡ nhiều hoạt chất, đóng kết quả bằng Escape và giữ hàm lượng khi lưu. S-06 vẫn chờ nghiệm thu.


## Đợt 4 — Đã triển khai, chờ nghiệm thu

- Người dùng duyệt nhóm S-08, V-01, V-02, V-03. S-06 vẫn chờ nghiệm thu sau điều chỉnh picker, không tự đánh dấu hoàn tất.
- S-08: giữ relationship thực của BookingPatientProfile, dùng lại relationshipLabels của booking; thiếu/không nhận diện thì Người thân. Giữ option ALL/SELF, ID và logic lọc hiện có.
- V-01: page title kết quả dùng resultTitle (24/30px); tên cơ sở trên card 18/20px; không đổi section title hoặc shared style.
- V-02: code hiện tại vẫn có empty card lồng nên đã bỏ border/shadow/padding dư của lớp trong; mô tả 14px, line-height 24px, padding responsive.
- V-03: tăng chữ dữ liệu chính của bảng/chi tiết hóa đơn lên 14px, metadata giữ nhỏ hơn, số tiền có tabular-nums; giữ padding/min-width, phép tính, phân trang và điều hướng.
- Sáu file code: PatientAppointmentsPage.tsx, PatientResultsPage.tsx, EncounterCard.tsx, FamilyProfilesPanel.tsx, InvoiceTable.tsx, InvoiceDetail.tsx. Không sửa shared component/API/routing.
- Đạt: ESLint sáu file, TypeScript toàn dự án (--noEmit --incremental false), review diff và diff --check.
- Chưa chạy kiểm thử trình duyệt/API runtime. Nghiệm thu cả desktop/mobile: quan hệ Cha/Mẹ/Con và fallback, lọc ALL/SELF/người thân; tên cơ sở dài; gia đình rỗng/có dữ liệu; hóa đơn tiền dài và các trạng thái, cuộn ngang, mở chi tiết, phân trang; kiểm tra bố cục ở zoom 200%.
- Dừng chờ người dùng nghiệm thu Đợt 4; chưa chuyển Đợt 5.


## Tiếp tục sau Đợt 4

- Người dùng xác nhận "done, tiếp" sau Đợt 4 và yêu cầu bỏ cột mã hóa đơn/dòng mã lượt khám trong InvoiceTable.tsx. Ghi nhận nghiệm thu phạm vi Đợt 4 và chỉnh bảng hóa đơn.
- Thay đổi bảng hóa đơn giữ nút mở chi tiết, pagination và tham số điều hướng; ESLint/TypeScript/diff check đã đạt khi triển khai. Không suy diễn rằng mọi ca runtime đã được kiểm thử riêng.
- Đợt 5 (S-05, S-10, S-13, V-08): đã đối chiếu source, đang lập phương án, chờ duyệt; chưa sửa code. Kiểm tra giao diện quản trị tập trung desktop theo yêu cầu.
- S-06 sau sửa picker vẫn chưa có xác nhận nghiệm thu riêng. S-01 bỏ qua, S-02 chưa xử lý.


### Đợt 5 — Điều chỉnh phạm vi theo người dùng

- Người dùng xác nhận không có chức năng xuất Excel và yêu cầu bỏ hẳn nút. Đã bỏ nút, handler/state cục bộ và câu mô tả xuất báo cáo trong SystemLogView.tsx. Không thay API hoặc refactor luồng export ở ngoài component.
- Đạt: ESLint, TypeScript toàn dự án, review diff, diff --check. Chưa kiểm tra trình duyệt.
- S-13 chỉ còn kiểm tra khoảng ngày và báo lỗi gần bộ lọc; không triển khai chức năng xuất. S-05, S-10, S-13, V-08 còn chờ phê duyệt triển khai; không ghi nhận hoàn tất Đợt 5.


## Đợt 5 — Đã được người dùng nghiệm thu

- Người dùng duyệt triển khai S-05, S-10, S-13, V-08 sau khi yêu cầu bỏ nút xuất Excel.
- S-05: bỏ chuông/chấm đỏ không có hành vi trong FacilityAdminPage.tsx và SystemAdminPage.tsx, giữ menu tài khoản.
- S-10: SystemResourceView.tsx không render dòng cũ khi loading; thêm aria-busy/loading status; khóa Thêm/Làm mới và ngăn submit tìm kiếm khi đang tải. Giữ API, pagination và logic lọc.
- S-13: SystemLogView.tsx chặn khoảng ngày ngược, báo lỗi cạnh Đến ngày và focus ô đó; sửa ngày thì xóa thông báo. Cùng ngày/một đầu bỏ trống vẫn hợp lệ. Không khôi phục xuất Excel.
- V-08: dùng AddButton hiện có cho CTA thêm; nút Sửa/Cấp tài khoản cùng hàng tăng lên 36px để khớp nút trạng thái; menu RankActions hiện đã 36px nên không sửa. Header action giữ 40px, search/filter giữ 44px.
- Chỉ sửa bốn file code trong phạm vi; không đổi shared component, API, routing hay phân quyền. Các thay đổi từ những đợt trước được giữ nguyên.
- Đạt: ESLint bốn file, TypeScript toàn dự án (--noEmit --incremental false), review diff, diff --check. Kiểm tra thực thi submit handler trích từ source với callback/FormData mô phỏng: 6 ca (ngày ngược, tăng dần, cùng ngày, chỉ từ ngày, chỉ đến ngày, bỏ trống cả hai) đều đạt; không thay thế kiểm thử trình duyệt/API.
- Chưa chạy trình duyệt: cần nghiệm thu desktop hai header, danh mục khi mạng chậm/loading, tìm kiếm/phân trang và thao tác sau khi tải; kiểm tra hàng nút nhiều action, nhật ký ngày sai/đúng, xóa lỗi khi đổi ngày; xác nhận không còn nút Xuất Excel.
- Người dùng xác nhận "done": nghiệm thu S-05, S-10, S-13, V-08. Không tự chuyển sang Đợt 6.


- Tiến độ mới nhất: Đợt 5 đã được người dùng nghiệm thu. Agent không ghi nhận thêm ca kiểm thử runtime ngoài kết quả đã báo cáo; chờ chỉ định cho Đợt 6 (AUD-02, AUD-03, AUD-04).
