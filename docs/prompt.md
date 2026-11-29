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