# 06. Thiết kế cơ sở dữ liệu MedConnect

Thiết kế theo PostgreSQL từ Flyway V1–V55 trong BE `5cb102f`. Có **46 bảng nghiệp vụ** và một view tính trạng thái phí khám. Bảng lịch sử Flyway phục vụ quản lý migration. ERD ghi các quan hệ trọng tâm. Danh mục bên dưới bao phủ toàn bộ bảng còn tồn tại theo migration, với khóa và cột nghiệp vụ tiêu biểu.

## ERD 1 · Tài khoản, hồ sơ và cơ sở

```mermaid
erDiagram
    ACCOUNT ||--o{ ACCOUNT_ROLE : "có quyền"
    ROLE ||--o{ ACCOUNT_ROLE : "định nghĩa"
    HOSPITAL o|--o{ ACCOUNT_ROLE : "phạm vi cơ sở"
    ACCOUNT ||--o{ ACCOUNT_PATIENT : "được truy cập"
    PATIENT ||--o{ ACCOUNT_PATIENT : "hồ sơ được liên kết"
    PATIENT ||--o{ PATIENT_ALLERGY : "có dị ứng"
    PATIENT ||--o{ PATIENT_CONDITION : "có tiền sử"
    HOSPITAL ||--o{ HOSPITAL_SPECIALTY : "cung cấp"
    SPECIALTY ||--o{ HOSPITAL_SPECIALTY : "định nghĩa"
    HOSPITAL ||--o{ STAFF : "quản lý"
    ACCOUNT ||--o| STAFF : "tài khoản nhân viên"
    HOSPITAL ||--o{ ROOM : "có phòng"
    STAFF o|--o{ ROOM : "phụ trách CLS"
    HOSPITAL ||--o{ RANK_PRICE : "cấu hình giá"
    RANK ||--o{ RANK_PRICE : "có mức giá"
```

## ERD 2 · Lịch, hàng chờ và lượt khám

```mermaid
erDiagram
    STAFF ||--o{ WORK_SCHEDULE : "được phân công"
    ROOM ||--o{ WORK_SCHEDULE : "diễn ra tại"
    WORK_SCHEDULE ||--o{ TIME_SLOT : "chia khung"
    WORK_SCHEDULE ||--o| EXAM_QUEUE_STATE : "theo dõi thứ tự"
    WORK_SCHEDULE o|--o{ APPOINTMENT : "tiếp nhận theo ca"
    TIME_SLOT o|--o{ APPOINTMENT : "giữ chỗ"
    PATIENT ||--o{ APPOINTMENT : "người khám"
    ACCOUNT ||--o{ APPOINTMENT : "tài khoản tạo lịch"
    APPOINTMENT ||--o| APPOINTMENT_SLOT_HOLD : "có giữ chỗ"
    TIME_SLOT ||--o{ APPOINTMENT_SLOT_HOLD : "khung đang giữ"
    APPOINTMENT ||--o| APPOINTMENT_CONFIRMATION_EMAIL : "trạng thái email"
    APPOINTMENT ||--o| ENCOUNTER : "phát sinh lượt khám"
    ENCOUNTER o|--o{ EXAM_QUEUE_STATE : "lượt đang gọi"
    ENCOUNTER ||--o{ DIAGNOSED_ICD10 : "ghi chẩn đoán"
    ICD10 o|--o{ DIAGNOSED_ICD10 : "mã chuẩn"
    ENCOUNTER ||--o| RECORD_ACCESS_REVOCATION : "có thu hồi quyền"
```

## ERD 3 · CLS và thanh toán

```mermaid
erDiagram
    SERVICE_CATEGORY o|--o{ SERVICE_CATEGORY : "nhóm cha"
    HOSPITAL ||--o{ SERVICE : "cung cấp"
    SERVICE_CATEGORY ||--o{ SERVICE : "phân loại"
    SERVICE ||--o{ LAB_PARAMETER : "định nghĩa chỉ số"
    ROOM ||--o{ ROOM_SERVICE : "cấu hình tại phòng"
    SERVICE ||--o{ ROOM_SERVICE : "được liên kết"
    ENCOUNTER ||--o{ ORDERED_SERVICE : "có chỉ định"
    SERVICE ||--o{ ORDERED_SERVICE : "dịch vụ được chỉ định"
    ROOM o|--o{ ORDERED_SERVICE : "phòng được phân"
    ORDERED_SERVICE ||--o{ LAB_RESULT_VALUE : "có giá trị"
    LAB_PARAMETER ||--o{ LAB_RESULT_VALUE : "ứng với chỉ số"
    ORDERED_SERVICE ||--o{ SERVICE_RESULT_MEDIA : "có tệp kết quả"
    APPOINTMENT ||--o{ INVOICE : "có phiếu thu"
    ENCOUNTER o|--o{ INVOICE : "gắn lượt khám khi có"
    INVOICE o|--o{ ORDERED_SERVICE : "thu phí chỉ định"
    INVOICE ||--o{ TRANSACTION : "có giao dịch"
    INVOICE ||--o{ PAYMENT_REFUND : "có hoàn phí"
    TRANSACTION ||--o{ PAYMENT_REFUND : "hoàn cho giao dịch"
```

## ERD 4 · Đơn thuốc, nhật ký và thông báo

```mermaid
erDiagram
    MEDICINE ||--o{ MEDICINE_INGREDIENT : "gồm hoạt chất"
    INGREDIENT ||--o{ MEDICINE_INGREDIENT : "thành phần"
    MEDICINE ||--o{ HOSPITAL_MEDICINE : "tồn theo cơ sở"
    HOSPITAL ||--o{ HOSPITAL_MEDICINE : "quản lý kho"
    ENCOUNTER ||--o| PRESCRIPTION : "có đơn thuốc"
    PRESCRIPTION ||--o{ PRESCRIBED_MEDICINE : "có dòng thuốc"
    HOSPITAL_MEDICINE ||--o{ PRESCRIBED_MEDICINE : "được kê"
    ACCOUNT ||..o{ SYSTEM_LOG : "tham chiếu logic"
    ENCOUNTER o|..o{ SYSTEM_LOG : "tham chiếu logic"
    HOSPITAL ||--o{ STAFF_OPERATION_LOG : "có nhật ký"
    ACCOUNT ||--o{ STAFF_OPERATION_LOG : "thao tác"
    ACCOUNT ||--o{ NOTIFICATION : "nhận thông báo"
    ORDERED_SERVICE o|--o{ NOTIFICATION : "tham chiếu chỉ định"
    PATIENT ||--o{ EMERGENCY_RECORD_ACCESS : "hồ sơ được cấp quyền"
    STAFF ||--o{ EMERGENCY_RECORD_ACCESS : "người nhận quyền"
    HOSPITAL o|--o{ ARTICLE : "bài của cơ sở"
```

## Danh mục bảng và cột nghiệp vụ

| Bảng | Khóa và cột tiêu biểu | Chức năng |
|---|---|---|
| `account` | `id`, định danh đăng nhập, mật khẩu băm, trạng thái | Xác thực tài khoản |
| `role` | `id`, `code` | Danh mục vai trò |
| `account_role` | `id`, `account_id`, `role_id`, `hospital_id`, `revoked_at` | Quyền toàn hệ thống hoặc theo cơ sở |
| `account_patient` | Liên kết `account_id`, `patient_id`, `relationship` | Hồ sơ bản thân và người thân |
| `patient` | `id`, `patient_code`, định danh băm/che, ngày sinh | Hồ sơ người khám |
| `patient_allergy` | `id`, `patient_id`, `ingredient_id`, `note` | Dị ứng và ghi chú |
| `patient_condition` | `id`, `patient_id`, `icd10_id`, `note` | Tiền sử bệnh và ghi chú |
| `hospital` | `id`, `code`, `status`, cấu hình giờ và thời hạn đặt | Cơ sở y tế |
| `specialty` | `id`, `code`, `name` | Danh mục chuyên khoa |
| `hospital_specialty` | `id`, cặp `hospital_id`, `specialty_id` | Chuyên khoa áp dụng tại cơ sở |
| `staff` | `id`, `account_id`, `hospital_id`, `rank_id`, `specialty_id` | Nhân sự theo cơ sở |
| `rank` | `id`, `code`, `name` | Trình độ bác sĩ |
| `rank_price` | `id`, `hospital_id`, `rank_id`, `price` | Đơn giá khám theo trình độ |
| `room` | `id`, `hospital_id`, `specialty_id`, `room_type`, `service_type`, `primary_technician_id` | Phòng khám hoặc CLS |
| `work_schedule` | `id`, `room_id`, `staff_id`, `work_date`, `session`, `accepting_new_patients` | Ca và khả năng tiếp nhận |
| `time_slot` | `id`, `work_schedule_id`, giờ bắt đầu/kết thúc, `max_patients`, `online_quota`, `online_booked`, `offline_booked` | Sức chứa và phiên bản khung |
| `appointment` | `id`, `patient_id`, `account_id`, `hospital_id`, `work_schedule_id`, `time_slot_id`, `channel`, `status` | Lịch hẹn và dữ liệu xếp hàng |
| `appointment_slot_hold` | PK `appointment_id`, `work_schedule_id`, `time_slot_id`, `queue_number` | Giữ chỗ khi chờ phân khoa |
| `appointment_confirmation_email` | PK `appointment_id`, trạng thái gửi | Theo dõi lần xác nhận qua email theo cấu hình |
| `exam_queue_state` | PK `work_schedule_id`, `called_encounter_id`, bộ đếm lượt | Trạng thái hàng chờ theo ca |
| `encounter` | `id`, `appointment_id`, `status`, `in_room`, kết luận, cờ đáng chú ý | Lượt khám thực tế |
| `icd10` | `id`, `code`, `name` | Danh mục chẩn đoán |
| `diagnosed_icd10` | `id`, `encounter_id`, `icd10_id`, `is_primary` | Chẩn đoán của một lượt |
| `service_category` | `id`, `service_category_id`, `code` | Cây nhóm dịch vụ |
| `service` | `id`, `hospital_id`, `service_category_id`, `code`, `room_type`, `price` | Dịch vụ và giá theo cơ sở |
| `room_service` | `id`, cặp `room_id`, `service_id` | Liên kết phòng và dịch vụ |
| `lab_parameter` | `id`, `service_id`, tên, đơn vị và khoảng tham chiếu | Cấu hình chỉ số |
| `ordered_service` | `id`, `encounter_id`, `service_id`, `room_id`, `invoice_id`, `status`, `queue_status`, `queue_position` | Chỉ định, phân phòng, kết quả và hàng chờ |
| `lab_result_value` | `id`, `ordered_service_id`, `lab_parameter_id` | Giá trị xét nghiệm nếu có |
| `service_result_media` | `id`, `ordered_service_id`, `object_key`, `type`, `size_bytes` | Metadata ảnh, PDF và tệp được hỗ trợ |
| `storage_cleanup_job` | `id`, `object_key` duy nhất | Theo dõi công việc dọn tệp kho đối tượng |
| `ingredient` | `id`, tên hoạt chất | Danh mục hoạt chất |
| `medicine` | `id`, `code`, `name`, `strength`, `dosage_form` | Danh mục thuốc |
| `medicine_ingredient` | Liên kết `medicine_id`, `ingredient_id` | Thành phần của thuốc |
| `hospital_medicine` | `id`, `hospital_id`, `medicine_id`, `total` | Tồn thuốc tại cơ sở |
| `prescription` | `id`, `encounter_id`, ngày kê, ghi chú | Đơn thuốc theo lượt khám |
| `prescribed_medicine` | `id`, `prescription_id`, `hospital_medicine_id`, `quantity` | Dòng thuốc, liều lượng và hướng dẫn |
| `invoice` | `id`, `appointment_id`, `encounter_id`, `kind`, `status`, tổng gốc/giảm/trả | Phí khám, đợt CLS hoặc điều chỉnh |
| `transaction` | `id`, `invoice_id`, mã tham chiếu, số tiền, trạng thái | Giao dịch và đối soát |
| `payment_refund` | `id`, `appointment_id`, `invoice_id`, `transaction_id`, `request_id` | Khoản hoàn và trạng thái |
| `notification` | `id`, `account_id`, `patient_id`, `ordered_service_id` | Thông báo trong ứng dụng |
| `record_access_revocation` | PK `encounter_id`, `account_id`, thời điểm thu hồi | Quyền đọc bệnh sử theo lượt |
| `emergency_record_access` | `id`, `hospital_id`, `patient_id`, `staff_id`, `granted_by` | Quyền khẩn cấp |
| `system_log` | `id`, `account_id`, `encounter_id`, `event_type`, `detail` JSONB | Sự kiện hệ thống |
| `staff_operation_log` | `id`, `hospital_id`, `account_id`, `action`, `entity_id` | Nhật ký vận hành cơ sở |
| `article` | `id`, `hospital_id`, `specialty_id`, `source_url`, trạng thái xuất bản | Bài tự soạn hoặc nhập URL |

## Ràng buộc và lưu trữ

- **Phạm vi dữ liệu** · Các dữ liệu vận hành của cơ sở được ràng buộc bằng `hospital_id` trực tiếp hoặc qua lịch, lượt khám, phòng và dịch vụ. Quan hệ `account_patient` xác định hồ sơ bệnh nhân được phép truy cập.
- **Sức chứa và hàng chờ** · BE tách số đặt online khỏi số đặt offline. Offline còn chỗ khi tổng số đã đặt thấp hơn `max_patients`. Khóa ca, phiên bản khung và khóa giữ chỗ bảo vệ các thao tác đồng thời. Trạng thái phòng dựa trên `encounter.in_room` và dữ liệu hàng chờ.
- **Thanh toán** · View `consultation_payment_state` tổng hợp phí khám của lịch. Khóa ngoại ghép giữ nhất quán giữa lịch, encounter, hóa đơn và hoàn phí. Ghi giá gốc và phần giảm BHYT ngay trên dữ liệu nghiệp vụ.
- **Đơn thuốc** · Kho `hospital_medicine.total` giảm khi hoàn tất encounter. Cập nhật có điều kiện đủ tồn và cùng giao dịch với đóng ca. Thiếu bất kỳ thuốc nào thì toàn bộ giao dịch hoàn tác.
- **Nhật ký** · `system_log.account_id` và `encounter_id` là tham chiếu logic để lưu lịch sử, schema không đặt khóa ngoại cho hai cột này. V55 tạo chỉ mục duy nhất có điều kiện cho `(account_id, encounter_id)` trên sự kiện `ENCOUNTER_VIEWED` với `resource=HISTORY_VIEW`.
- **Tệp** · MinIO giữ tệp nhị phân. PostgreSQL lưu `object_key` và metadata, BE tạo URL ký có thời hạn. Redis hỗ trợ dữ liệu tạm của ứng dụng như OTP. Những dữ liệu này không được biểu diễn như bảng PostgreSQL.
- **Nguồn đối chiếu** · `Backend/src/main/resources/db/migration`. V20 bỏ bảng `department`, V29 bổ sung giữ chỗ, V41 bổ sung bài nhập URL, V46–V51 cập nhật phí và thông báo, V52–V55 cập nhật tồn thuốc, ghi chú, tệp và nhật ký. `Backend/docs/erd/schema.sql` và từ điển dữ liệu mô tả các phiên bản trước, migration quyết định schema áp dụng.

