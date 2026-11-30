# 01. Sơ đồ tuần tự MedConnect

Hai mươi sơ đồ sử dụng tên API BE, bỏ tiền tố `/api/v1`. Các thao tác trong cùng một thông điệp có thể bao gồm nhiều lớp BE. Mã UC tham chiếu [đặc tả use case](03-dac-ta-use-case.md).

## SD01 · Đăng ký, xác minh và đăng nhập

UC04, UC05

```mermaid
sequenceDiagram
    actor U as Người dùng
    participant F as FE
    participant A as Auth BE
    participant D as PostgreSQL
    participant O as Kênh OTP
    U->>F: Nhập thông tin đăng ký
    F->>A: POST /auth/register
    A->>D: Lưu tài khoản và hồ sơ theo luồng đăng ký
    A->>O: Gửi OTP
    U->>F: Nhập mã được gửi
    F->>A: POST /auth/verify-otp
    alt Mã hợp lệ
    A-->>F: Xác thực thành công
    F->>A: POST /auth/login
    A-->>F: Access token và refresh token
    else Mã sai hoặc hết hạn
    A-->>F: Yêu cầu kiểm tra mã hoặc gửi lại
    end
```

## SD02 · Liên kết hồ sơ gia đình

UC07, UC08

```mermaid
sequenceDiagram
    actor P as Bệnh nhân
    participant F as FE
    participant B as Hồ sơ BE
    participant D as PostgreSQL
    P->>F: Thêm người thân
    F->>B: POST /patient/family-members/create
    B->>D: Xác định hồ sơ theo định danh và quyền liên kết
    alt Đã có hồ sơ phù hợp
    B->>D: Liên kết với hồ sơ hiện hữu
    else Hồ sơ mới
    B->>D: Lưu hồ sơ và quan hệ
    end
    B-->>F: Trả hồ sơ gia đình đã cập nhật
    P->>F: Sửa hoặc gỡ người thân
    F->>B: Cập nhật hồ sơ hoặc gỡ liên kết
```

## SD03 · Đặt khám online dịch vụ hoặc BHYT

UC10, UC11

```mermaid
sequenceDiagram
    actor P as Bệnh nhân
    participant F as FE
    participant B as Lịch hẹn BE
    participant D as PostgreSQL
    P->>F: Chọn hồ sơ, hình thức, cơ sở và khung
    F->>B: Tìm khung đặt online
    B->>D: Lọc lịch mở, hạn mức online và thời gian trước khung ít nhất 60 phút
    D-->>B: Khung đủ điều kiện
    F->>B: POST /patient/appointments/create hoặc /bhyt/create
    B->>D: Kiểm tra lại hạn mức, khóa giữ chỗ và lưu lịch
    alt Xác định được phòng
    B->>D: Lưu lịch BOOKED và chuẩn bị phiếu khám khi đủ điều kiện
    else BHYT chờ phân chuyên khoa
    B->>D: Lưu PENDING_SPECIALTY và giữ chỗ theo luồng áp dụng
    end
    B-->>F: Kết quả đặt lịch
```

## SD04 · Đăng ký offline tại quầy

UC18

```mermaid
sequenceDiagram
    actor R as Lễ tân
    participant F as FE
    participant B as Tiếp nhận và lịch BE
    participant D as PostgreSQL
    R->>F: Chọn bệnh nhân, hình thức và chuyên khoa
    F->>B: POST /clinic/reception/slots/search với offline=true
    B->>D: Lấy khung chưa kết thúc và sức chứa còn lại
    B-->>F: Trả khung theo ngày
    F->>F: Focus khung hiện tại nếu còn chỗ
    R->>F: Nhập lý do và đăng ký
    F->>B: POST /clinic/appointments/create
    B->>D: Giữ chỗ offline, cấp số và tạo dữ liệu phí khám
    B-->>F: Lịch được tạo
    F-->>R: Quay về tra cứu và hiển thị toast
```

## SD05 · Thanh toán online và đối soát VNPAY

UC13

```mermaid
sequenceDiagram
    actor P as Bệnh nhân
    participant F as FE
    participant B as Billing BE
    participant V as VNPAY
    participant D as PostgreSQL
    P->>F: Chọn phiếu và phương thức VNPAY
    F->>B: POST /patient/invoices/create-payment
    B->>D: Tạo giao dịch và mã tham chiếu
    B-->>F: URL thanh toán
    F->>V: Chuyển đến cổng thanh toán
    V->>B: GET /webhooks/payment/vnpay/ipn với tham chiếu, số tiền và chữ ký
    B->>D: Đối chiếu, khóa giao dịch và cập nhật nếu hợp lệ
    B-->>V: Phản hồi kết quả xử lý IPN
    V-->>F: Return URL
    F->>B: POST /patient/invoices/vnpay-return
    B-->>F: Trạng thái đối chiếu
```

## SD06 · Check-in tại cơ sở

UC19

```mermaid
sequenceDiagram
    actor R as Lễ tân
    participant F as FE
    participant B as Tiếp nhận BE
    participant D as PostgreSQL
    participant E as SSE
    R->>F: Tra cứu mã lịch hoặc quét QR
    F->>B: Lấy chi tiết lịch
    B-->>F: Lịch, trạng thái và thông tin phí
    R->>F: Xác nhận bệnh nhân đã có mặt
    F->>B: POST /clinic/encounters/check-in
    B->>D: Kiểm tra lịch và tạo encounter hoặc xử lý lượt quay lại
    B->>D: Cập nhật trạng thái lịch và kiểm tra phí khám
    B-->>F: Mã lượt khám và thanh toán
    B-->>E: Phát thay đổi hàng chờ sau commit
```

## SD07 · Phân chuyên khoa cho lịch BHYT chờ xử lý

UC20

```mermaid
sequenceDiagram
    actor R as Lễ tân
    participant F as FE
    participant B as Tiếp nhận BE
    participant D as PostgreSQL
    R->>F: Mở danh sách chờ phân khoa
    F->>B: GET /clinic/appointments/pending-specialty
    F->>B: Tìm khung theo lịch hẹn chờ phân khoa
    B->>D: Đối chiếu giữ chỗ và khung phù hợp
    B-->>F: Danh sách đủ điều kiện
    F->>B: POST /clinic/reception/appointments/assign-specialty
    B->>D: Xác nhận giữ chỗ hoặc phân lại theo điều kiện
    B->>D: Gắn chuyên khoa, ca, phòng và bác sĩ
    B-->>F: Lịch đã xác nhận
```

## SD08 · Đổi chuyên khoa lúc tiếp nhận

UC21

```mermaid
sequenceDiagram
    actor R as Lễ tân
    participant F as FE
    participant B as Đổi lịch BE
    participant D as PostgreSQL
    R->>F: Chọn đổi chuyên khoa
    F->>B: Lấy khung offline và xem trước chênh lệch
    B-->>F: Chỗ còn và phương án phí
    R->>F: Chọn khung và nhập lý do
    F->>B: POST /clinic/reception/appointments/change-specialty
    B->>D: Kiểm tra trạng thái, khóa và đổi chỗ cũ sang chỗ mới
    B->>D: Chuyển kênh OFFLINE, cấp số và tiếp nhận
    B->>D: Ghi nhận phần thu thêm hoặc hoàn dư nếu có
    B-->>F: Lịch, mã lượt và kết quả đối soát
```

## SD09 · Thu tiền mặt hoặc xử lý hoàn tiền

UC22, UC23

```mermaid
sequenceDiagram
    actor R as Lễ tân
    participant F as FE
    participant B as Billing BE
    participant D as PostgreSQL
    R->>F: Mở chi tiết phiếu thu
    F->>B: POST /clinic/invoices/detail
    B-->>F: Phí, tình trạng và giao dịch
    alt Thu tiền mặt
    F->>B: POST /clinic/invoices/pay-cash
    B->>D: Khóa phiếu và ghi giao dịch thu tiền
    else Xử lý khoản hoàn
    F->>B: POST /clinic/invoices/refund
    B->>D: Đối chiếu khoản được hoàn và ghi nhận nghiệp vụ
    end
    B-->>F: Kết quả và trạng thái phiếu
```

## SD10 · Bác sĩ gọi, tiếp nhận và đánh vắng mặt

UC24, UC25

```mermaid
sequenceDiagram
    actor C as Bác sĩ
    participant F as FE
    participant B as Hàng chờ khám BE
    participant D as PostgreSQL
    participant E as SSE
    C->>F: Mở hàng chờ ca được phân công
    F->>B: POST /clinic/encounters/doctor-queue
    B-->>F: Bệnh nhân và lượt đủ điều kiện gọi
    F->>B: POST /clinic/encounters/call
    B->>D: Khóa ca và lưu lượt đang gọi
    alt Bệnh nhân vào phòng
    F->>B: POST /clinic/encounters/start
    B->>D: Xác minh hàng chờ và phí, chuyển IN_PROGRESS
    else Bệnh nhân vắng
    F->>B: POST /clinic/encounters/absent
    B->>D: Đánh vắng và ghi điều kiện lùi lượt
    end
    B-->>E: Cập nhật màn hàng chờ
```

## SD11 · Xem bệnh sử và ghi nhật ký

UC09, UC26

```mermaid
sequenceDiagram
    actor C as Bác sĩ
    participant F as FE
    participant B as Quyền truy cập BE
    participant D as PostgreSQL
    C->>F: Mở hồ sơ hoặc bệnh án cũ
    F->>B: Yêu cầu đọc lịch sử hoặc chi tiết
    B->>D: Xác định lượt đang khám và quyền đọc hồ sơ
    alt Được phép
    B->>D: Thêm HISTORY_VIEW nếu ca và tài khoản chưa có bản ghi
    D-->>B: Trả dữ liệu được phép xem
    B-->>F: Hiển thị bệnh sử
    else Quyền bị thu hồi hoặc ngoài phạm vi
    B->>D: Ghi sự kiện từ chối
    B-->>F: Báo không có quyền
    end
```

## SD12 · Ghi nhận lâm sàng và chẩn đoán ICD-10

UC27

```mermaid
sequenceDiagram
    actor C as Bác sĩ
    participant F as FE
    participant B as Khám BE
    participant D as PostgreSQL
    C->>F: Nhập ghi nhận lâm sàng
    F->>B: POST /clinic/encounters/update-clinical
    B->>D: Cập nhật dữ liệu của encounter đang mở
    C->>F: Tìm và chọn chẩn đoán
    F->>B: POST /clinic/icd10/search-cursor
    B->>D: Tìm chẩn đoán theo từ khóa và con trỏ
    D-->>B: Danh mục theo con trỏ
    B-->>F: Trả kết quả tìm
    F->>B: POST /clinic/encounters/save-diagnoses
    B->>D: Cập nhật danh sách chẩn đoán và cờ chẩn đoán chính
```

## SD13 · Chỉ định CLS và tạo phiếu theo đợt

UC28

```mermaid
sequenceDiagram
    actor C as Bác sĩ
    participant F as FE
    participant B as CLS BE
    participant D as PostgreSQL
    C->>F: Tìm và chọn dịch vụ CLS
    F->>B: POST /clinic/ordered-services/create-batch
    B->>D: Kiểm tra encounter, dịch vụ, loại phòng và khóa chống trùng
    B->>D: Lưu các dịch vụ, tính tiền và tạo phiếu PARACLINICAL
    B->>D: Gửi thông báo theo chính sách và nhả phòng khám để chờ CLS
    B-->>F: Trả các chỉ định mới
    Note over B,D: Phân phòng thực hiện được xử lý sau khi phiếu đã thanh toán
```

## SD14 · Chốt thanh toán CLS và phân phòng

UC13, UC22, UC32

```mermaid
sequenceDiagram
    actor P as Người thanh toán
    participant B as Billing BE
    participant J as Xử lý thanh toán CLS
    participant D as PostgreSQL
    participant E as SSE
    P->>B: Thanh toán tại quầy hoặc thanh toán qua cổng
    B->>D: Xác nhận hóa đơn PAID
    B-->>J: InvoicePaidEvent sau khi giao dịch thành công
    J->>D: Tìm phòng cùng loại có KTV, ưu tiên tải thấp
    J->>D: Gắn phòng cho dịch vụ và cập nhật hàng chờ
    J-->>E: Báo dữ liệu CLS thay đổi
    Note over J,D: Job xử lý lại phiếu đã trả có dịch vụ chưa được phân phòng
```

## SD15 · KTV gọi bệnh nhân và xử lý vắng mặt

UC32, UC33

```mermaid
sequenceDiagram
    actor K as KTV CLS
    participant F as FE
    participant B as Hàng chờ CLS BE
    participant D as PostgreSQL
    K->>F: Mở hàng chờ phòng phụ trách
    F->>B: POST /clinic/ordered-services/search-room-queue
    B->>D: Nhóm dịch vụ đã thanh toán theo encounter và phòng
    F->>B: POST /clinic/ordered-services/call-patient
    B->>D: Khóa phòng và đánh dấu CALLED
    alt Bệnh nhân vào phòng
    F->>B: POST /clinic/ordered-services/receive-patient
    B->>D: Chuyển nhóm chỉ định sang IN_PROGRESS
    B-->>F: Mở trang thực hiện theo encounter và phòng
    else Vắng hoặc quay lại
    F->>B: Gọi absent-patient hoặc return-patient
    B->>D: Cập nhật thứ tự, lùi sau tối đa hai người chờ khi quay lại
    end
```

## SD16 · Tải tệp và công bố kết quả CLS

UC34, UC35

```mermaid
sequenceDiagram
    actor K as KTV CLS
    participant F as FE
    participant B as CLS BE
    participant M as MinIO
    participant D as PostgreSQL
    K->>F: Chọn dịch vụ, nhập nội dung hoặc chọn PDF/ảnh
    F->>B: Multipart upload-result-media hoặc replace-result-media
    B->>B: Kiểm tra quyền phòng, loại và dung lượng tệp
    B->>M: Lưu tệp tại khóa theo cơ sở, bệnh nhân, lượt và chỉ định
    B->>D: Lưu metadata, lên lịch dọn tệp cũ nếu thay
    F->>B: POST /clinic/ordered-services/save-result
    F->>B: POST /clinic/ordered-services/complete
    B->>D: Công bố kết quả và tạo thông báo
    B-->>F: Trạng thái đã hoàn thành
```

## SD17 · Bác sĩ tiếp tục ca sau CLS

UC29

```mermaid
sequenceDiagram
    actor C as Bác sĩ
    participant F as FE
    participant B as Khám BE
    participant D as PostgreSQL
    B-->>F: SSE báo dữ liệu thay đổi khi có kết quả
    F->>B: Tải lại hàng chờ ca khám
    B->>D: Kiểm tra trạng thái các chỉ định và phòng
    B-->>F: Bệnh nhân đủ điều kiện quay lại
    C->>F: Chọn bệnh nhân và tiếp tục chẩn đoán
    F->>B: POST /clinic/encounters/resume-after-cls
    B->>D: Kiểm tra phòng, bác sĩ và quyền chiếm phòng
    B-->>F: Mở lại bệnh án cùng encounter
```

## SD18 · Hoàn tất lượt khám và trừ tồn kho

UC30

```mermaid
sequenceDiagram
    actor C as Bác sĩ
    participant F as FE
    participant B as Khám và kho BE
    participant D as PostgreSQL
    C->>F: Xác nhận kết luận và đơn thuốc cuối cùng
    F->>B: POST /clinic/encounters/complete
    B->>D: Khóa encounter và kiểm tra điều kiện đóng ca
    B->>D: Lưu đơn nếu có, trừ tồn kho theo lượng kê với điều kiện đủ tồn
    alt Đủ tồn và đủ điều kiện hoàn tất
    B->>D: Cập nhật encounter và lịch thành COMPLETED
    B-->>F: Hoàn tất lượt khám
    else Thiếu thuốc hoặc bước sau thất bại
    B->>D: Hoàn tác giao dịch
    B-->>F: Báo lỗi, lượt khám tiếp tục mở
    end
```

## SD19 · Bệnh nhân xem phiếu CLS từ thông báo

UC15, UC16

```mermaid
sequenceDiagram
    actor P as Bệnh nhân
    participant F as FE
    participant B as Kết quả BE
    participant D as PostgreSQL
    participant M as MinIO
    P->>F: Mở thông báo có kết quả
    F->>B: POST /patient/ordered-services/detail
    B->>D: Kiểm tra hồ sơ được liên kết và chỉ định đã công bố
    B->>M: Kiểm tra tệp và tạo URL ký có thời hạn
    B-->>F: Nội dung phiếu và metadata tệp
    F->>M: Mở ảnh hoặc PDF bằng URL ký
    M-->>F: Tệp kết quả
    F-->>P: Hiển thị nội dung và công cụ xem tệp
```

## SD20 · Quản trị cơ sở lập và công bố lịch tuần

UC39

```mermaid
sequenceDiagram
    actor A as Quản trị cơ sở
    participant F as FE
    participant B as Lịch làm việc BE
    participant D as PostgreSQL
    A->>F: Mở lưới tuần và chọn phòng, bác sĩ
    F->>B: POST /admin/work-schedules/week
    B-->>F: Ca và trạng thái khóa
    F->>B: POST /admin/work-schedules/save-draft
    B->>D: Kiểm tra trùng lịch, phân công và lưu nháp
    A->>F: Công bố lịch
    F->>B: POST /admin/work-schedules/publish
    B->>D: Kiểm tra ràng buộc, kích hoạt ca và cập nhật khung
    B-->>F: Trả lịch tuần đã công bố
```
