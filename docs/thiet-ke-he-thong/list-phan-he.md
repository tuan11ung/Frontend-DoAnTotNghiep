# Danh sách phân hệ MedConnect

Backend có **8 nhóm tiền tố HTTP** sau `/api/v1`. Trong báo cáo, có thể trình bày **5 phân hệ nghiệp vụ chính** theo bảng dưới đây.

## Phân hệ nghiệp vụ

| Phân hệ | Tiền tố API | Chức năng chính |
|---|---|---|
| Cổng bệnh nhân | `/patient` | Đặt lịch, quản lý hồ sơ và người thân, xem hàng chờ, thanh toán, xem kết quả khám và nhận thông báo. |
| Vận hành khám chữa bệnh | `/clinic` | Lễ tân tiếp nhận và check-in, bác sĩ khám và kê đơn, kỹ thuật viên thực hiện cận lâm sàng, lãnh đạo xem ca khám đáng chú ý. |
| Quản trị cơ sở | `/admin` | Quản lý nhân sự, chuyên khoa, phòng, lịch làm việc, dịch vụ, giá khám và thuốc của cơ sở. |
| Quản trị hệ thống | `/system` | Quản lý bệnh viện, danh mục dùng chung, bài viết, thông báo và nhật ký hệ thống. |
| Cổng công khai | `/public` | Tra cứu bệnh viện, đọc tin tức, dùng chatbot và xem bảng gọi số công khai. |

## Nhóm API dùng chung và tích hợp

| Tiền tố API | Chức năng |
|---|---|
| `/auth` | Đăng nhập, đăng ký và khôi phục mật khẩu. |
| `/hospitals` | Endpoint `/hospitals/{hospitalId}/admins` cho quản trị hệ thống cấp tài khoản quản trị cơ sở. |
| `/webhooks` | Tiếp nhận thông báo kết quả thanh toán (IPN) từ VNPAY qua `/webhooks/payment/vnpay/ipn`. |

## Đối chiếu với giao diện

Frontend có bốn khu vực riêng cho lễ tân (`/reception`), bác sĩ (`/doctor`), kỹ thuật viên (`/technician`) và lãnh đạo (`/leader`). Cả bốn thuộc phân hệ vận hành khám chữa bệnh khi thống kê theo tiền tố API `/clinic`.
