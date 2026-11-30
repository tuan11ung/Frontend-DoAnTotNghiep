# Phụ lục · Điểm vào FE và API BE

Đối chiếu FE có **42 route trang** và BE có **237 ánh xạ HTTP** khai báo trong controller. Endpoint ghi theo đường dẫn BE, bỏ tiền tố ngữ cảnh `/api/v1`. Một số màn hình quản trị đổi tab trên cùng một route. Các route mẫu và các API tích hợp cũng xuất hiện trong phụ lục, quyền và điều kiện sử dụng nằm trong từng controller.

## Route Next.js

- `/admin/facility`
- `/admin/facility/work-schedules`
- `/admin/system`
- `/booking`
- `/chatbot`
- `/clinic/encounters/[id]`
- `/doctor/emergency`
- `/doctor/encounters/[encounterId]/history/[historyId]`
- `/doctor/encounters/[encounterId]`
- `/doctor`
- `/doctor/queue`
- `/doctor/work-schedules`
- `/doctors/[id]`
- `/guides/[slug]`
- `/hospitals/[id]`
- `/hospitals`
- `/leader/notable-encounters`
- `/news/[articleId]`
- `/news`
- `/`
- `/patient/appointments`
- `/patient/family/[patientId]/health`
- `/patient/family`
- `/patient/forgot-password`
- `/patient/history-access`
- `/patient/login`
- `/patient/notifications`
- `/patient/payments`
- `/patient/payments/vnpay/return`
- `/patient/profile`
- `/patient/register`
- `/patient/results`
- `/queue`
- `/reception/appointments`
- `/reception`
- `/reception/payments`
- `/reception/preview`
- `/search`
- `/technician`
- `/technician/patients/[encounterId]`
- `/technician/queue`
- `/tin-tuc`

## Endpoint theo module BE

### appointment

- `AppointmentClinicController` · `POST /clinic/reception/appointments/search`
- `AppointmentController` · `POST /patient/appointments/available-slots/search`, `POST /patient/appointments/bhyt/specialties/search`, `POST /patient/appointments/bhyt/available-slots/search`, `POST /patient/appointments/bhyt/create`, `POST /patient/appointments/create`, `POST /patient/appointments/search`, `POST /patient/appointments/detail`, `POST /patient/appointments/cancel`, `POST /clinic/appointments/create`
- `AppointmentReceptionController` · `GET /clinic/appointments/pending-specialty`

### article

- `ArticleHospitalController` · `POST /admin/articles/search`, `POST /admin/articles/detail`, `POST /admin/articles/import-url`, `POST /admin/articles/save`, `POST /admin/articles/publication`, `POST /admin/articles/delete`
- `ArticlePublicController` · `POST /public/articles/search`, `POST /public/articles/detail`
- `ArticleSystemController` · `POST /system/articles/search`, `POST /system/articles/detail`, `POST /system/articles/save`, `POST /system/articles/change-publication`, `POST /system/articles/upload-thumbnail`

### auth

- `AuthController` · `POST /auth/register`, `POST /auth/verify-otp`, `POST /auth/resend-otp`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/me`, `POST /auth/logout`
- `PasswordController` · `POST /auth/forgot-password`, `POST /auth/reset-password`, `POST /auth/change-password`

### billing

- `InvoiceClinicController` · `POST /clinic/invoices/search`, `POST /clinic/invoices/detail`, `POST /clinic/invoices/pay-cash`
- `InvoicePatientController` · `POST /patient/invoices/search`, `POST /patient/invoices/detail`, `POST /patient/invoices/create-payment`
- `InvoiceRefundController` · `POST /clinic/invoices/refund`
- `PaymentWebhookController` · `GET /webhooks/payment/vnpay/ipn`, `POST /webhooks/payment/{provider}`
- `VnpayPatientController` · `POST /patient/invoices/payment-options`, `POST /patient/invoices/vnpay-return`

### catalog

- `Icd10ClinicController` · `POST /clinic/icd10/search-cursor`, `POST /clinic/icd10/search`
- `Icd10SystemController` · `POST /system/icd10/search`, `POST /system/icd10/save`
- `IngredientClinicController` · `POST /clinic/ingredients/search`
- `IngredientSystemController` · `POST /system/ingredients/search`, `POST /system/ingredients/save`
- `MedicineClinicController` · `POST /clinic/medicines/search`
- `MedicineSystemController` · `POST /system/medicines/search`, `POST /system/medicines/save`

### directory

- `AiChatPublicController` · `POST /public/ai-chats/send`
- `BusinessTimePublicController` · `POST /public/time/current`
- `DirectoryController` · `POST /public/directory/doctors/search`, `POST /public/directory/doctors/detail`, `POST /public/directory/services/search`, `POST /public/directory/queue/rooms`, `POST /public/directory/queue/display`
- `FacilityDashboardController` · `POST /admin/dashboard/overview`

### encounter

- `EncounterClinicController` · `POST /clinic/encounters/check-in`, `POST /clinic/encounters/queue`, `POST /clinic/encounters/doctor-queue`, `POST /clinic/encounters/call`, `POST /clinic/encounters/absent`, `POST /clinic/encounters/resume-after-cls`, `POST /clinic/encounters/start`, `POST /clinic/encounters/update-clinical`, `POST /clinic/encounters/save-diagnoses`, `POST /clinic/encounters/complete`, `POST /clinic/encounters/detail`, `POST /clinic/encounters/history/search`, `POST /clinic/encounters/notable/search`, `POST /clinic/encounters/notable/detail`
- `EncounterPatientController` · `POST /patient/encounters/search`, `POST /patient/encounters/detail`
- `PatientQueueController` · `POST /patient/appointments/queue`
- `QueueEventsController` · `GET /clinic/encounters/queue-events`, `GET /patient/appointments/queue-events`, `GET /public/directory/queue/events`, `GET /clinic/ordered-services/events`

### facility

- `HospitalAdminController` · `POST /admin/hospitals/detail`, `POST /admin/hospitals/update`, `POST /admin/hospitals/upload-logo`
- `HospitalPatientController` · `POST /patient/hospitals/search`
- `HospitalPublicController` · `POST /public/hospitals/search`, `POST /public/hospitals/detail`, `POST /public/hospitals/specialties/search`
- `HospitalSpecialtyAdminController` · `POST /admin/hospital-specialties/search`, `POST /admin/hospital-specialties/catalog/search`, `POST /admin/hospital-specialties/add`, `POST /admin/hospital-specialties/change-status`
- `HospitalSystemController` · `POST /system/hospitals/search`, `POST /system/hospitals/detail`, `POST /system/hospitals/create`, `POST /system/hospitals/update`, `POST /system/hospitals/suspend`, `POST /system/hospitals/activate`
- `RoomAdminController` · `POST /admin/rooms/search`, `POST /admin/rooms/save`, `POST /admin/rooms/change-status`
- `RoomServiceAdminController` · `POST /admin/room-services/search`, `GET /admin/room-services/{id}`, `POST /admin/room-services/create`, `POST /admin/room-services/update`, `DELETE /admin/room-services/{id}`
- `SpecialtySystemController` · `POST /system/specialties/search`, `POST /system/specialties/save`

### medicalservice

- `LabParameterAdminController` · `POST /admin/lab-parameters/search`, `POST /admin/lab-parameters/save`
- `MedicalServiceAdminController` · `POST /admin/medical-services/search`, `POST /admin/medical-services/detail`, `POST /admin/medical-services/save`, `POST /admin/medical-services/change-status`, `POST /admin/medical-services/import-preview`, `POST /admin/medical-services/export`
- `MedicalServiceClinicController` · `POST /clinic/medical-services/search`, `POST /clinic/medical-services/search-cursor`, `POST /clinic/medical-services/detail`
- `ServiceCategoryAdminController` · `POST /admin/service-categories/search`
- `ServiceCategoryClinicController` · `POST /clinic/service-categories/search`
- `ServiceCategorySystemController` · `POST /system/service-categories/search`, `POST /system/service-categories/save`, `POST /system/service-categories/change-status`

### notification

- `NotificationPatientController` · `POST /patient/notifications/search`, `POST /patient/notifications/unread-count`, `POST /patient/notifications/mark-read`, `POST /patient/notifications/mark-all-read`
- `NotificationSystemController` · `POST /system/notifications/send`

### paraclinical

- `OrderedServiceClinicController` · `POST /clinic/ordered-services/patient`, `POST /clinic/ordered-services/call-patient`, `POST /clinic/ordered-services/absent-patient`, `POST /clinic/ordered-services/return-patient`, `POST /clinic/ordered-services/receive-patient`, `POST /clinic/ordered-services/create-batch`, `POST /clinic/ordered-services/search-room-queue`, `POST /clinic/ordered-services/rooms`, `POST /clinic/ordered-services/finish-performance`, `POST /clinic/ordered-services/create`, `POST /clinic/ordered-services/search-by-encounter`, `POST /clinic/ordered-services/history/search`, `POST /clinic/ordered-services/search-queue`, `POST /clinic/ordered-services/detail`, `POST /clinic/ordered-services/cancel`, `POST /clinic/ordered-services/start`, `POST /clinic/ordered-services/save-result`, `POST /clinic/ordered-services/complete`, `POST /clinic/ordered-services/upload-result-media`, `POST /clinic/ordered-services/delete-result-media`, `POST /clinic/ordered-services/replace-result-media`
- `OrderedServicePatientController` · `POST /patient/ordered-services/orders/search`, `POST /patient/ordered-services/search`, `POST /patient/ordered-services/detail`

### patient

- `FamilyMemberPatientController` · `POST /patient/family-members/create`, `POST /patient/family-members/remove`
- `PatientAllergyClinicController` · `POST /clinic/patient-allergies/list`, `POST /clinic/patient-allergies/save`
- `PatientAllergyPatientController` · `POST /patient/allergies/list`, `POST /patient/allergies/save`, `POST /patient/allergies/delete`
- `PatientConditionClinicController` · `POST /clinic/patient-conditions/list`, `POST /clinic/patient-conditions/save`
- `PatientConditionPatientController` · `POST /patient/conditions/list`, `POST /patient/conditions/save`, `POST /patient/conditions/delete`
- `PatientPatientController` · `POST /patient/patients/search`
- `PatientProfileClinicController` · `POST /clinic/patients/detail`
- `PatientProfilePatientController` · `POST /patient/profiles/list`, `POST /patient/profiles/detail`, `POST /patient/profiles/update`

### pharmacy

- `HospitalMedicineAdminController` · `POST /admin/hospital-medicines/search`, `POST /admin/hospital-medicines/catalog/search`, `POST /admin/hospital-medicines/save`
- `HospitalMedicineClinicController` · `POST /clinic/hospital-medicines/search`, `POST /clinic/hospital-medicines/search-cursor`, `POST /clinic/hospital-medicines/detail`

### prescription

- `PrescriptionClinicController` · `POST /clinic/prescriptions/create`, `POST /clinic/prescriptions/update`, `POST /clinic/prescriptions/delete`, `POST /clinic/prescriptions/detail`
- `PrescriptionPatientController` · `POST /patient/prescriptions/detail`

### reception

- `ReceptionController` · `POST /clinic/reception/patients/search`, `POST /clinic/reception/patients/create`, `POST /clinic/reception/appointments/detail`, `POST /clinic/reception/slots/search`, `POST /clinic/reception/booking-window`, `POST /clinic/reception/appointments/assign-specialty`, `POST /clinic/reception/appointments/change-specialty/preview`, `POST /clinic/reception/appointments/change-specialty/slots`, `POST /clinic/reception/appointments/change-specialty`, `POST /clinic/reception/invoices/context`
- `ReceptionLifecycleController` · `POST /clinic/reception/patients/account-status`, `POST /clinic/reception/patients/create-account`, `POST /clinic/reception/appointments/overdue/search`, `POST /clinic/reception/appointments/overdue/close`

### recordaccess

- `EmergencyAccessController` · `POST /clinic/emergency/doctor-options`, `POST /clinic/emergency/grants/search`, `POST /clinic/emergency/grant`, `POST /clinic/emergency/revoke`, `POST /clinic/emergency/my-grants`, `POST /clinic/emergency/records/search`, `POST /clinic/emergency/records/detail`
- `RecordConsentController` · `POST /patient/history-access/list`, `POST /patient/history-access/change`

### schedule

- `TimeSlotAdminController` · `POST /admin/time-slots/search`, `POST /admin/time-slots/update`
- `WorkScheduleAdminController` · `POST /admin/work-schedules/search`, `POST /admin/work-schedules/detail`, `POST /admin/work-schedules/week`, `POST /admin/work-schedules/doctor-options`, `POST /admin/work-schedules/save-draft`, `POST /admin/work-schedules/publish`, `POST /admin/work-schedules/change-doctor`, `POST /admin/work-schedules/import-preview`, `POST /admin/work-schedules/delete`
- `WorkScheduleClinicController` · `POST /clinic/work-schedules/workload`, `POST /clinic/work-schedules/intake`, `POST /clinic/work-schedules/my-search`, `POST /clinic/work-schedules/my-queue-rooms`

### staff

- `HospitalAdminSystemController` · `POST /hospitals/{hospitalId}/admins`
- `RankPatientController` · `POST /patient/ranks/search`
- `RankPriceAdminController` · `POST /admin/rank-prices/rank-catalog/search`, `POST /admin/rank-prices/search`, `POST /admin/rank-prices/save`
- `RankSystemController` · `POST /system/ranks/search`, `POST /system/ranks/save`, `DELETE /system/ranks/{id}`
- `StaffAdminController` · `POST /admin/staff/search`, `POST /admin/staff/detail`, `POST /admin/staff/create`, `POST /admin/staff/update`, `POST /admin/staff/change-status`

### systemlog

- `SystemLogSystemController` · `POST /system/system-logs/search`, `POST /system/system-logs/export`

## Kênh ngoài HTTP đồng bộ

- SSE theo dõi phòng khám, bệnh nhân, bảng gọi số và hàng chờ CLS qua các endpoint `text/event-stream`.
- WebSocket/STOMP phục vụ thông báo. Ứng dụng dùng các API HTTP để truy vấn và cập nhật trạng thái đã đọc.
- Tác vụ định kỳ xử lý dữ liệu đến hạn như lịch vắng, phiếu cần đối soát và dọn tệp lưu trữ theo cấu hình BE.
