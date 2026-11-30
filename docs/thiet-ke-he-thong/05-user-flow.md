# 05. Luồng điều hướng MedConnect

Các mũi tên nối màn hình hoặc điểm chuyển trạng thái có tác động tới điều hướng. Tên và đường dẫn bám theo Next.js App Router. Các nút điều kiện trong sơ đồ phản ánh bước người dùng có thể đi tiếp.

## UF01 · Cổng công khai và bệnh nhân

```mermaid
flowchart TD
    H["Trang chủ /"] --> DS["Danh mục bệnh viện /hospitals"]
    H --> TS["Tìm kiếm /search"]
    H --> N["Tin tức /news"]
    N --> ND["Chi tiết bài /news/[articleId]"]
    H --> AI["Trợ lý /chatbot"]
    DS --> HD["Chi tiết bệnh viện /hospitals/[id]"]
    TS --> HD
    TS --> DR["Chi tiết bác sĩ /doctors/[id]"]
    HD --> BK["Đặt khám /booking"]
    DR --> BK
    BK --> A{"Có phiên bệnh nhân?"}
    A -->|Chưa| LG["Đăng nhập /patient/login"]
    LG --> RG["Đăng ký /patient/register"]
    LG --> FP["Quên mật khẩu /patient/forgot-password"]
    RG --> LG
    FP --> LG
    A -->|Có| MODE{"Chọn hình thức"}
    MODE --> BH["BHYT"]
    MODE --> DV["Khám dịch vụ"]
    BH --> CF["Chọn cơ sở, ngày, khung và thông tin khám"]
    DV --> CF
    CF --> AP["Lịch khám /patient/appointments"]
    AP --> Q["Theo dõi hàng chờ cá nhân"]
    AP --> PAY["Viện phí /patient/payments"]
    PAY --> GW["VNPAY"]
    GW --> RT["Kết quả giao dịch /patient/payments/vnpay/return"]
    RT --> PAY
    AP --> RS["Kết quả khám /patient/results"]
    RS --> RSD["Chi tiết encounter hoặc phiếu CLS"]
    HOME["Cổng bệnh nhân"] --> P["Hồ sơ /patient/profile"]
    P --> F["Gia đình /patient/family"]
    F --> FH["Sức khỏe người thân"]
    HOME --> HA["Quyền truy cập bệnh sử /patient/history-access"]
    HOME --> NO["Thông báo /patient/notifications"]
    NO --> RSD
    NO --> PAY
    NO --> AP
```

## UF02 · Lễ tân

```mermaid
flowchart TD
    R["Tiếp đón /reception"] --> A["Danh sách lịch /reception/appointments"]
    R --> T["Đăng ký tại quầy ?tab=registration"]
    T --> X["Tra cứu hoặc tạo hồ sơ"]
    X --> M["Chọn hình thức và chuyên khoa"]
    M --> G["Chọn ngày và khung, nhập lý do"]
    G --> S["Đăng ký thành công, hiện toast"]
    S --> X
    A --> C["Check-in ?tab=checkin"]
    R --> C
    C --> D["Chi tiết lịch"]
    D --> OK["Xác nhận đến khám"]
    D --> TR["Đổi chuyên khoa và tiếp nhận offline"]
    OK --> W["Thông tin lượt khám và phí"]
    TR --> W
    W --> P["Thu viện phí /reception/payments"]
    P --> I["Chi tiết, thu tiền hoặc xử lý hoàn"]
    R --> U["Phân chuyên khoa ?tab=pending-specialty"]
    U --> UD["Chi tiết lịch chờ và chọn khung"]
    UD --> A
```

## UF03 · Bác sĩ, KTV và lãnh đạo

```mermaid
flowchart TD
    S["Lịch làm việc /doctor/work-schedules"] --> Q["Hàng chờ /doctor/queue"]
    Q --> C["Gọi lượt đủ điều kiện"]
    C -->|Vắng mặt| Q
    C -->|Vào phòng| H["Bệnh án /doctor/encounters/[encounterId]"]
    H --> HS["Hồ sơ, tiền sử và lịch sử khám"]
    HS --> HIST["Bệnh án cũ /history/[historyId]"]
    H --> CL["Khám lâm sàng và ICD-10"]
    CL --> O["Chỉ định và kết quả CLS"]
    O --> PAY["Bệnh nhân hoặc lễ tân thanh toán CLS"]
    PAY --> KQ["Hàng chờ /technician/queue"]
    KQ --> KC["Gọi, gọi lại, vắng mặt hoặc tiếp nhận"]
    KC -->|Tiếp nhận| KP["Thực hiện /technician/patients/[encounterId]"]
    KP --> KR["Lưu tệp và công bố kết quả"]
    KR --> KQ
    KR --> RE["Quay lại sau CLS trong hàng chờ bác sĩ"]
    RE --> H
    KR --> PR["Phiếu kết quả bệnh nhân"]
    H --> Rx["Kê đơn và kết luận"]
    Rx --> Done["Hoàn tất lượt khám"]
    Done --> Q
    Done -->|Có đánh dấu| L["Lãnh đạo /leader/notable-encounters"]
    Q --> E["Quyền khẩn cấp /doctor/emergency"]
```

## UF04 · Quản trị cơ sở

```mermaid
flowchart TD
    A["/admin/facility · Tổng quan"] --> F["Thông tin cơ sở"]
    A --> S["Chuyên khoa"]
    A --> R["Phòng"]
    A --> ST["Tài khoản nhân viên"]
    S --> W["/admin/facility/work-schedules"]
    R --> W
    ST --> W
    W --> W1["Lưới tuần hoặc nhập lịch"]
    W1 --> W2["Lưu nháp, sửa ca và khung"]
    W2 --> W3["Công bố lịch"]
    A --> P["Dịch vụ và bảng giá"]
    P --> RP["Giá khám theo trình độ"]
    P --> SR["Danh mục và giá dịch vụ"]
    A --> LB["Chỉ số xét nghiệm"]
    LB --> LP["Chọn dịch vụ và chỉnh chỉ số"]
    A --> M["Thuốc của cơ sở"]
    M --> MS["Tra cứu và điều chỉnh tồn"]
    A --> B["Quản lý bài viết"]
    B --> BD["Soạn thủ công hoặc nhập URL"]
    BD --> BP["Duyệt đăng hoặc gỡ đăng"]
```

## UF05 · Quản trị hệ thống

```mermaid
flowchart TD
    S["/admin/system · Tổng quan"] --> H["Cơ sở y tế"]
    H --> HD["Chi tiết, cấu hình và quản trị viên cơ sở"]
    S --> LOG["Nhật ký hệ thống"]
    LOG --> LX["Lọc và xuất nhật ký"]
    S --> D["Danh mục y khoa"]
    D --> SP["Chuyên khoa"]
    D --> ICD["ICD-10"]
    D --> I["Hoạt chất"]
    D --> M["Thuốc"]
    S --> C["Cấu hình nền tảng"]
    C --> SC["Nhóm dịch vụ"]
    C --> R["Trình độ bác sĩ"]
    C --> A["Bài viết sức khỏe"]
    A --> AP["Soạn, lưu và xuất bản"]
```
