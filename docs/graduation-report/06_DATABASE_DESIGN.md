# Thiết kế cơ sở dữ liệu

Nguồn chuẩn cho cấu trúc vật lý là PostgreSQL 16 trong container tạm cô lập. Đã thực thi tuần tự SQL V1–V56 với giao dịch riêng cho từng file. V36 cần bổ sung một liên kết chuyên khoa hoạt động cho cơ sở seed trong môi trường tạm; xem TC-10. Không nạp dev-migration. Kết quả mô tả schema ứng dụng, không bao gồm bảng lịch sử nội bộ do Flyway tạo khi chạy qua ứng dụng.

Có **46 bảng, 437 cột, 86 khóa ngoại và 186 index** (gồm index phục vụ ràng buộc). Trong ERD, cạnh có nhãn là tên cột ở bảng con; tính tùy chọn dựa trên NOT NULL, tính duy nhất dựa trên unique index đơn cột không điều kiện. Đối với unique có điều kiện, đọc thêm biểu thức tại từ điển.


[erd-full](diagrams/erd-full.mmd)



[erd-booking](diagrams/erd-booking.mmd)



[erd-clinical](diagrams/erd-clinical.mmd)



[erd-billing](diagrams/erd-billing.mmd)



[erd-access](diagrams/erd-access.mmd)

## Đọc các quan hệ chính

Một tài khoản có thể quản lý nhiều hồ sơ qua account_patient. Lịch hẹn là bước đặt chỗ; lượt khám bắt đầu khi tiếp nhận, vì vậy cả hai đối tượng có trạng thái riêng. Liên kết giữ suất cho phép chờ lễ tân phân chuyên khoa trong khi hệ thống vẫn kiểm soát công suất. Hóa đơn tách yêu cầu thu tiền và các lần giao dịch, cho phép kiểm tra callback lặp. Dữ liệu định danh, nội dung lâm sàng và nhật ký truy cập thuộc những nhóm bảng khác nhau.

## Từ điển vật lý

### `account`

Danh tính đăng nhập, trạng thái và dữ liệu xác thực.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `email` | `character varying(255)` | Có | — |
| `username` | `character varying(100)` | Có | — |
| `phone` | `character varying(20)` | Có | — |
| `hashed_password` | `character varying(255)` | Có | — |
| `full_name` | `character varying(100)` | Không | — |
| `gender` | `character varying(10)` | Có | — |
| `avatar_object_key` | `character varying(500)` | Có | — |
| `status` | `character varying(20)` | Không | `'PENDING'::character varying` |
| `email_verified_at` | `timestamp with time zone` | Có | — |
| `failed_login_count` | `integer` | Không | `0` |
| `locked_until` | `timestamp with time zone` | Có | — |
| `last_login_at` | `timestamp with time zone` | Có | — |
| `token_version` | `integer` | Không | `0` |
| `created_at` | `timestamp with time zone` | Không | `now()` |
| `updated_at` | `timestamp with time zone` | Có | — |

**Ràng buộc**

- `account_check` · `CHECK (((email IS NOT NULL) OR (phone IS NOT NULL)))`
- `account_email_key` · `UNIQUE (email)`
- `account_gender_check` · `CHECK (((gender)::text = ANY ((ARRAY['MALE'::character varying, 'FEMALE'::character varying, 'OTHER'::character varying])::text[])))`
- `account_phone_key` · `UNIQUE (phone)`
- `account_pkey` · `PRIMARY KEY (id)`
- `account_status_check` · `CHECK (((status)::text = ANY ((ARRAY['PENDING'::character varying, 'ACTIVE'::character varying, 'LOCKED'::character varying, 'DISABLED'::character varying])::text[])))`
- `account_username_key` · `UNIQUE (username)`

**Index**

- `account_email_key` · `CREATE UNIQUE INDEX account_email_key ON public.account USING btree (email)`
- `account_phone_key` · `CREATE UNIQUE INDEX account_phone_key ON public.account USING btree (phone)`
- `account_pkey` · `CREATE UNIQUE INDEX account_pkey ON public.account USING btree (id)`
- `account_username_key` · `CREATE UNIQUE INDEX account_username_key ON public.account USING btree (username)`


### `account_patient`

Liên kết tài khoản với hồ sơ được quản lý và quan hệ gia đình.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `account_id` | `bigint` | Không | — |
| `patient_id` | `bigint` | Không | — |
| `relationship` | `character varying(20)` | Không | — |
| `created_at` | `timestamp with time zone` | Không | `now()` |

**Ràng buộc**

- `account_patient_account_id_patient_id_key` · `UNIQUE (account_id, patient_id)`
- `account_patient_pkey` · `PRIMARY KEY (id)`
- `account_patient_relationship_check` · `CHECK (((relationship)::text = ANY ((ARRAY['SELF'::character varying, 'FATHER'::character varying, 'MOTHER'::character varying, 'CHILD'::character varying, 'WIFE'::character varying, 'HUSBAND'::character varying, 'SIBLING'::character varying, 'GRANDPARENT'::character varying, 'GRANDCHILD'::character varying, 'OTHER'::character varying])::text[])))`
- `fk_account_patient_account_id` · `FOREIGN KEY (account_id) REFERENCES account(id)`
- `fk_account_patient_patient_id` · `FOREIGN KEY (patient_id) REFERENCES patient(id)`

**Index**

- `account_patient_account_id_patient_id_key` · `CREATE UNIQUE INDEX account_patient_account_id_patient_id_key ON public.account_patient USING btree (account_id, patient_id)`
- `account_patient_pkey` · `CREATE UNIQUE INDEX account_patient_pkey ON public.account_patient USING btree (id)`
- `idx_account_patient_account_id` · `CREATE INDEX idx_account_patient_account_id ON public.account_patient USING btree (account_id)`
- `idx_account_patient_patient_id` · `CREATE INDEX idx_account_patient_patient_id ON public.account_patient USING btree (patient_id)`
- `uq_account_patient_account_id_partial` · `CREATE UNIQUE INDEX uq_account_patient_account_id_partial ON public.account_patient USING btree (account_id) WHERE ((relationship)::text = 'SELF'::text)`
- `uq_account_patient_patient_id_partial` · `CREATE UNIQUE INDEX uq_account_patient_patient_id_partial ON public.account_patient USING btree (patient_id) WHERE ((relationship)::text = 'SELF'::text)`


### `account_role`

Gán vai trò cho tài khoản.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `account_id` | `bigint` | Không | — |
| `role_id` | `bigint` | Không | — |
| `hospital_id` | `bigint` | Có | — |
| `granted_at` | `timestamp with time zone` | Không | `now()` |
| `revoked_at` | `timestamp with time zone` | Có | — |

**Ràng buộc**

- `account_role_pkey` · `PRIMARY KEY (id)`
- `fk_account_role_account_id` · `FOREIGN KEY (account_id) REFERENCES account(id)`
- `fk_account_role_hospital_id` · `FOREIGN KEY (hospital_id) REFERENCES hospital(id)`
- `fk_account_role_role_id` · `FOREIGN KEY (role_id) REFERENCES role(id)`

**Index**

- `account_role_pkey` · `CREATE UNIQUE INDEX account_role_pkey ON public.account_role USING btree (id)`
- `idx_account_role_account_id` · `CREATE INDEX idx_account_role_account_id ON public.account_role USING btree (account_id)`
- `idx_account_role_hospital_id` · `CREATE INDEX idx_account_role_hospital_id ON public.account_role USING btree (hospital_id)`
- `idx_account_role_role_id` · `CREATE INDEX idx_account_role_role_id ON public.account_role USING btree (role_id)`
- `uq_account_role_global_active` · `CREATE UNIQUE INDEX uq_account_role_global_active ON public.account_role USING btree (account_id, role_id) WHERE ((hospital_id IS NULL) AND (revoked_at IS NULL))`
- `uq_account_role_hospital_active` · `CREATE UNIQUE INDEX uq_account_role_hospital_active ON public.account_role USING btree (account_id, role_id, hospital_id) WHERE ((hospital_id IS NOT NULL) AND (revoked_at IS NULL))`


### `appointment`

Cam kết đặt khám theo cơ sở, ngày, ca, kênh và người khám.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `appointment_code` | `character varying(20)` | Không | — |
| `patient_id` | `bigint` | Không | — |
| `account_id` | `bigint` | Không | — |
| `staff_id` | `bigint` | Có | — |
| `room_id` | `bigint` | Có | — |
| `time_slot_id` | `bigint` | Có | — |
| `hospital_id` | `bigint` | Không | — |
| `appointment_date` | `date` | Không | — |
| `start_time` | `time without time zone` | Không | — |
| `price` | `numeric(12,0)` | Có | — |
| `appoint_reason` | `character varying(500)` | Không | — |
| `status` | `character varying(20)` | Không | `'BOOKED'::character varying` |
| `qr_token` | `character varying(100)` | Có | — |
| `booked_date` | `timestamp with time zone` | Không | `now()` |
| `cancelled_date` | `timestamp with time zone` | Có | — |
| `cancel_reason` | `character varying(255)` | Có | — |
| `created_at` | `timestamp with time zone` | Không | `now()` |
| `updated_at` | `timestamp with time zone` | Có | — |
| `channel` | `character varying(10)` | Không | `'ONLINE'::character varying` |
| `session` | `character varying(10)` | Không | — |
| `queue_number` | `integer` | Có | — |
| `missed_call` | `boolean` | Không | `false` |
| `requested_end_time` | `time without time zone` | Có | — |
| `work_schedule_id` | `bigint` | Có | — |
| `queue_deferred_until` | `bigint` | Có | — |
| `queue_missed_at` | `timestamp with time zone` | Có | — |
| `queue_late_arrived_at` | `timestamp with time zone` | Có | — |
| `queue_sort_order` | `bigint` | Có | — |
| `original_price` | `numeric(12,0)` | Có | — |
| `insurance_discount_percent` | `integer` | Không | `0` |

**Ràng buộc**

- `appointment_appointment_code_key` · `UNIQUE (appointment_code)`
- `appointment_channel_check` · `CHECK (((channel)::text = ANY ((ARRAY['ONLINE'::character varying, 'OFFLINE'::character varying])::text[])))`
- `appointment_check` · `CHECK ((((status)::text <> 'CANCELLED'::text) OR (cancelled_date IS NOT NULL)))`
- `appointment_insurance_discount_percent_check` · `CHECK ((insurance_discount_percent = ANY (ARRAY[0, 80])))`
- `appointment_original_price_check` · `CHECK ((original_price >= (0)::numeric))`
- `appointment_pkey` · `PRIMARY KEY (id)`
- `appointment_price_check` · `CHECK ((price >= (0)::numeric))`
- `appointment_qr_token_key` · `UNIQUE (qr_token)`
- `appointment_queue_deferred_until_check` · `CHECK ((queue_deferred_until >= 0))`
- `appointment_queue_number_check` · `CHECK ((queue_number > 0))`
- `appointment_queue_sort_order_check` · `CHECK ((queue_sort_order > 0))`
- `appointment_session_check` · `CHECK (((session)::text = ANY ((ARRAY['MORNING'::character varying, 'AFTERNOON'::character varying])::text[])))`
- `appointment_status_check` · `CHECK (((status)::text = ANY ((ARRAY['PENDING_SPECIALTY'::character varying, 'BOOKED'::character varying, 'CHECKED_IN'::character varying, 'CANCELLED'::character varying, 'ABSENT'::character varying, 'COMPLETED'::character varying])::text[])))`
- `ck_appointment_assignment` · `CHECK (((((status)::text = ANY ((ARRAY['PENDING_SPECIALTY'::character varying, 'CANCELLED'::character varying])::text[])) AND ((channel)::text = 'ONLINE'::text) AND (staff_id IS NULL) AND (room_id IS NULL) AND (time_slot_id IS NULL) AND (qr_token IS NULL) AND (queue_number IS NULL) AND (requested_end_time IS NOT NULL) AND (requested_end_time > start_time)) OR (((status)::text <> 'PENDING_SPECIALTY'::text) AND (staff_id IS NOT NULL) AND (room_id IS NOT NULL) AND (time_slot_id IS NOT NULL) AND (qr_token IS NOT NULL) AND (requested_end_time IS NULL))))`
- `ck_appointment_work_schedule_assignment` · `CHECK (((work_schedule_id IS NULL) = (time_slot_id IS NULL)))`
- `ck_appt_cancel_reason` · `CHECK ((((status)::text <> 'CANCELLED'::text) OR (NULLIF(btrim((cancel_reason)::text), ''::text) IS NOT NULL)))`
- `fk_appointment_account_id` · `FOREIGN KEY (account_id) REFERENCES account(id)`
- `fk_appointment_hospital_id` · `FOREIGN KEY (hospital_id) REFERENCES hospital(id)`
- `fk_appointment_patient_id` · `FOREIGN KEY (patient_id) REFERENCES patient(id)`
- `fk_appointment_room_id` · `FOREIGN KEY (room_id) REFERENCES room(id)`
- `fk_appointment_slot_schedule` · `FOREIGN KEY (time_slot_id, work_schedule_id) REFERENCES time_slot(id, work_schedule_id)`
- `fk_appointment_staff_id` · `FOREIGN KEY (staff_id) REFERENCES staff(id)`
- `fk_appointment_time_slot_id` · `FOREIGN KEY (time_slot_id) REFERENCES time_slot(id)`

**Index**

- `appointment_appointment_code_key` · `CREATE UNIQUE INDEX appointment_appointment_code_key ON public.appointment USING btree (appointment_code)`
- `appointment_pkey` · `CREATE UNIQUE INDEX appointment_pkey ON public.appointment USING btree (id)`
- `appointment_qr_token_key` · `CREATE UNIQUE INDEX appointment_qr_token_key ON public.appointment USING btree (qr_token)`
- `idx_appointment_account_id` · `CREATE INDEX idx_appointment_account_id ON public.appointment USING btree (account_id)`
- `idx_appointment_hospital_id` · `CREATE INDEX idx_appointment_hospital_id ON public.appointment USING btree (hospital_id)`
- `idx_appointment_hospital_id_appointment_date_status` · `CREATE INDEX idx_appointment_hospital_id_appointment_date_status ON public.appointment USING btree (hospital_id, appointment_date, status)`
- `idx_appointment_patient_id` · `CREATE INDEX idx_appointment_patient_id ON public.appointment USING btree (patient_id)`
- `idx_appointment_patient_id_appointment_date` · `CREATE INDEX idx_appointment_patient_id_appointment_date ON public.appointment USING btree (patient_id, appointment_date)`
- `idx_appointment_room_id` · `CREATE INDEX idx_appointment_room_id ON public.appointment USING btree (room_id)`
- `idx_appointment_session_queue` · `CREATE INDEX idx_appointment_session_queue ON public.appointment USING btree (work_schedule_id, queue_number, id)`
- `idx_appointment_staff_id` · `CREATE INDEX idx_appointment_staff_id ON public.appointment USING btree (staff_id)`
- `idx_appointment_time_slot_id` · `CREATE INDEX idx_appointment_time_slot_id ON public.appointment USING btree (time_slot_id)`
- `ix_appointment_pending_specialty` · `CREATE INDEX ix_appointment_pending_specialty ON public.appointment USING btree (hospital_id, appointment_date, start_time, id) WHERE ((status)::text = 'PENDING_SPECIALTY'::text)`
- `ix_appointment_time_slot` · `CREATE INDEX ix_appointment_time_slot ON public.appointment USING btree (time_slot_id)`
- `ux_appointment_schedule_queue_number` · `CREATE UNIQUE INDEX ux_appointment_schedule_queue_number ON public.appointment USING btree (work_schedule_id, queue_number) WHERE ((status)::text <> 'CANCELLED'::text)`
- `ux_appt_patient_date_session` · `CREATE UNIQUE INDEX ux_appt_patient_date_session ON public.appointment USING btree (patient_id, appointment_date, session) WHERE ((status)::text = ANY ((ARRAY['PENDING_SPECIALTY'::character varying, 'BOOKED'::character varying, 'CHECKED_IN'::character varying])::text[]))`


### `appointment_confirmation_email`

Theo dõi việc xác nhận lịch qua email.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `appointment_id` | `bigint` | Không | — |
| `recipient` | `character varying(255)` | Không | — |
| `subject` | `character varying(255)` | Không | — |
| `body` | `text` | Không | — |
| `attempts` | `integer` | Không | `0` |
| `next_attempt_at` | `timestamp with time zone` | Không | `now()` |
| `sent_at` | `timestamp with time zone` | Có | — |
| `created_at` | `timestamp with time zone` | Không | `now()` |

**Ràng buộc**

- `appointment_confirmation_email_appointment_id_fkey` · `FOREIGN KEY (appointment_id) REFERENCES appointment(id)`
- `appointment_confirmation_email_attempts_check` · `CHECK ((attempts >= 0))`
- `appointment_confirmation_email_pkey` · `PRIMARY KEY (appointment_id)`

**Index**

- `appointment_confirmation_email_pkey` · `CREATE UNIQUE INDEX appointment_confirmation_email_pkey ON public.appointment_confirmation_email USING btree (appointment_id)`
- `ix_appointment_confirmation_email_pending` · `CREATE INDEX ix_appointment_confirmation_email_pending ON public.appointment_confirmation_email USING btree (next_attempt_at) WHERE (sent_at IS NULL)`


### `appointment_slot_hold`

Liên kết lịch chờ phân khoa với suất đã giữ.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `appointment_id` | `bigint` | Không | — |
| `time_slot_id` | `bigint` | Không | — |
| `work_schedule_id` | `bigint` | Không | — |
| `queue_number` | `integer` | Không | — |
| `created_at` | `timestamp with time zone` | Không | `now()` |
| `service_type` | `character varying(10)` | Không | `'BHYT'::character varying` |
| `requested_rank_id` | `bigint` | Có | — |

**Ràng buộc**

- `appointment_slot_hold_appointment_id_fkey` · `FOREIGN KEY (appointment_id) REFERENCES appointment(id)`
- `appointment_slot_hold_pkey` · `PRIMARY KEY (appointment_id)`
- `appointment_slot_hold_queue_number_check` · `CHECK ((queue_number > 0))`
- `appointment_slot_hold_requested_rank_id_fkey` · `FOREIGN KEY (requested_rank_id) REFERENCES rank(id)`
- `appointment_slot_hold_service_type_check` · `CHECK (((service_type)::text = ANY ((ARRAY['BHYT'::character varying, 'SERVICE'::character varying])::text[])))`
- `appointment_slot_hold_time_slot_id_work_schedule_id_fkey` · `FOREIGN KEY (time_slot_id, work_schedule_id) REFERENCES time_slot(id, work_schedule_id)`
- `appointment_slot_hold_work_schedule_id_fkey` · `FOREIGN KEY (work_schedule_id) REFERENCES work_schedule(id)`
- `appointment_slot_hold_work_schedule_id_queue_number_key` · `UNIQUE (work_schedule_id, queue_number)`

**Index**

- `appointment_slot_hold_pkey` · `CREATE UNIQUE INDEX appointment_slot_hold_pkey ON public.appointment_slot_hold USING btree (appointment_id)`
- `appointment_slot_hold_work_schedule_id_queue_number_key` · `CREATE UNIQUE INDEX appointment_slot_hold_work_schedule_id_queue_number_key ON public.appointment_slot_hold USING btree (work_schedule_id, queue_number)`
- `idx_appointment_slot_hold_slot` · `CREATE INDEX idx_appointment_slot_hold_slot ON public.appointment_slot_hold USING btree (time_slot_id)`


### `article`

Nội dung biên tập, trạng thái xuất bản và thông tin bài viết nguồn.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `specialty_id` | `bigint` | Có | — |
| `title` | `character varying(255)` | Không | — |
| `summary` | `character varying(500)` | Có | — |
| `content` | `text` | Không | — |
| `thumbnail_object_key` | `character varying(500)` | Có | — |
| `is_published` | `boolean` | Không | `false` |
| `published_at` | `timestamp with time zone` | Có | — |
| `created_at` | `timestamp with time zone` | Không | `now()` |
| `updated_at` | `timestamp with time zone` | Có | — |
| `hospital_id` | `bigint` | Có | — |
| `source_url` | `character varying(2048)` | Có | — |
| `source_image_url` | `character varying(2048)` | Có | — |
| `imported_at` | `timestamp with time zone` | Có | — |

**Ràng buộc**

- `article_hospital_id_fkey` · `FOREIGN KEY (hospital_id) REFERENCES hospital(id)`
- `article_pkey` · `PRIMARY KEY (id)`
- `fk_article_specialty_id` · `FOREIGN KEY (specialty_id) REFERENCES specialty(id)`

**Index**

- `article_pkey` · `CREATE UNIQUE INDEX article_pkey ON public.article USING btree (id)`
- `idx_article_specialty_id` · `CREATE INDEX idx_article_specialty_id ON public.article USING btree (specialty_id)`
- `ix_article_hospital` · `CREATE INDEX ix_article_hospital ON public.article USING btree (hospital_id, id DESC)`
- `uk_article_hospital_source` · `CREATE UNIQUE INDEX uk_article_hospital_source ON public.article USING btree (hospital_id, source_url) WHERE (source_url IS NOT NULL)`


### `diagnosed_icd10`

Chẩn đoán chính và kèm theo của từng lượt khám.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `encounter_id` | `bigint` | Không | — |
| `icd10_id` | `bigint` | Có | — |
| `diagnosis_text` | `character varying(500)` | Có | — |
| `is_primary` | `boolean` | Không | `false` |
| `created_at` | `timestamp with time zone` | Không | `now()` |

**Ràng buộc**

- `diagnosed_icd10_check` · `CHECK (((icd10_id IS NOT NULL) OR (diagnosis_text IS NOT NULL)))`
- `diagnosed_icd10_encounter_id_icd10_id_key` · `UNIQUE (encounter_id, icd10_id)`
- `diagnosed_icd10_pkey` · `PRIMARY KEY (id)`
- `fk_diagnosed_icd10_encounter_id` · `FOREIGN KEY (encounter_id) REFERENCES encounter(id)`
- `fk_diagnosed_icd10_icd10_id` · `FOREIGN KEY (icd10_id) REFERENCES icd10(id)`

**Index**

- `diagnosed_icd10_encounter_id_icd10_id_key` · `CREATE UNIQUE INDEX diagnosed_icd10_encounter_id_icd10_id_key ON public.diagnosed_icd10 USING btree (encounter_id, icd10_id)`
- `diagnosed_icd10_pkey` · `CREATE UNIQUE INDEX diagnosed_icd10_pkey ON public.diagnosed_icd10 USING btree (id)`
- `idx_diagnosed_icd10_encounter_id` · `CREATE INDEX idx_diagnosed_icd10_encounter_id ON public.diagnosed_icd10 USING btree (encounter_id)`
- `idx_diagnosed_icd10_icd10_id` · `CREATE INDEX idx_diagnosed_icd10_icd10_id ON public.diagnosed_icd10 USING btree (icd10_id)`
- `uq_diagnosed_icd10_encounter_id_partial` · `CREATE UNIQUE INDEX uq_diagnosed_icd10_encounter_id_partial ON public.diagnosed_icd10 USING btree (encounter_id) WHERE is_primary`


### `emergency_record_access`

Quyền truy cập hồ sơ theo nghiệp vụ cấp cứu.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `hospital_id` | `bigint` | Không | — |
| `patient_id` | `bigint` | Không | — |
| `staff_id` | `bigint` | Không | — |
| `granted_by` | `bigint` | Không | — |
| `reason` | `character varying(500)` | Không | — |
| `created_at` | `timestamp with time zone` | Không | `now()` |
| `expires_at` | `timestamp with time zone` | Không | — |
| `revoked_at` | `timestamp with time zone` | Có | — |

**Ràng buộc**

- `emergency_record_access_check` · `CHECK ((expires_at > created_at))`
- `emergency_record_access_granted_by_fkey` · `FOREIGN KEY (granted_by) REFERENCES account(id)`
- `emergency_record_access_hospital_id_fkey` · `FOREIGN KEY (hospital_id) REFERENCES hospital(id)`
- `emergency_record_access_patient_id_fkey` · `FOREIGN KEY (patient_id) REFERENCES patient(id)`
- `emergency_record_access_pkey` · `PRIMARY KEY (id)`
- `emergency_record_access_staff_id_fkey` · `FOREIGN KEY (staff_id) REFERENCES staff(id)`

**Index**

- `emergency_record_access_pkey` · `CREATE UNIQUE INDEX emergency_record_access_pkey ON public.emergency_record_access USING btree (id)`
- `ix_emergency_access_lookup` · `CREATE INDEX ix_emergency_access_lookup ON public.emergency_record_access USING btree (hospital_id, staff_id, patient_id, expires_at) WHERE (revoked_at IS NULL)`


### `encounter`

Lượt khám được tiếp nhận và tiến độ xử lý lâm sàng.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `encounter_code` | `character varying(20)` | Không | — |
| `appointment_id` | `bigint` | Không | — |
| `status` | `character varying(20)` | Không | `'WAITING'::character varying` |
| `checked_in_date` | `timestamp with time zone` | Có | — |
| `checked_out_date` | `timestamp with time zone` | Có | — |
| `symptoms` | `text` | Có | — |
| `clinical_notes` | `text` | Có | — |
| `final_conclusion` | `character varying(1000)` | Có | — |
| `is_notable` | `boolean` | Không | `false` |
| `notable_reason` | `character varying(500)` | Có | — |
| `created_at` | `timestamp with time zone` | Không | `now()` |
| `updated_at` | `timestamp with time zone` | Có | — |
| `queue_number` | `integer` | Không | — |
| `call_count` | `integer` | Không | `0` |
| `last_called_at` | `timestamp with time zone` | Có | — |
| `returned_to_room_at` | `timestamp with time zone` | Có | — |
| `queue_position` | `integer` | Có | — |
| `in_room` | `boolean` | Không | `false` |

**Ràng buộc**

- `ck_encounter_call_count_non_negative` · `CHECK ((call_count >= 0))`
- `ck_encounter_in_room` · `CHECK (((NOT in_room) OR ((status)::text = 'IN_PROGRESS'::text)))`
- `ck_encounter_last_called_consistent` · `CHECK (((call_count = 0) OR (last_called_at IS NOT NULL)))`
- `ck_encounter_queue_number_positive` · `CHECK ((queue_number > 0))`
- `encounter_appointment_id_key` · `UNIQUE (appointment_id)`
- `encounter_check` · `CHECK ((((status)::text = ANY ((ARRAY['WAITING'::character varying, 'ABSENT'::character varying])::text[])) OR (checked_in_date IS NOT NULL)))`
- `encounter_check1` · `CHECK ((((status)::text <> 'COMPLETED'::text) OR (checked_out_date IS NOT NULL)))`
- `encounter_check2` · `CHECK (((NOT is_notable) OR (notable_reason IS NOT NULL)))`
- `encounter_encounter_code_key` · `UNIQUE (encounter_code)`
- `encounter_pkey` · `PRIMARY KEY (id)`
- `encounter_queue_position_check` · `CHECK ((queue_position > 0))`
- `encounter_status_check` · `CHECK (((status)::text = ANY ((ARRAY['WAITING'::character varying, 'IN_PROGRESS'::character varying, 'ABSENT'::character varying, 'COMPLETED'::character varying])::text[])))`
- `fk_encounter_appointment_id` · `FOREIGN KEY (appointment_id) REFERENCES appointment(id)`
- `uk_encounter_id_appointment` · `UNIQUE (id, appointment_id)`

**Index**

- `encounter_appointment_id_key` · `CREATE UNIQUE INDEX encounter_appointment_id_key ON public.encounter USING btree (appointment_id)`
- `encounter_encounter_code_key` · `CREATE UNIQUE INDEX encounter_encounter_code_key ON public.encounter USING btree (encounter_code)`
- `encounter_pkey` · `CREATE UNIQUE INDEX encounter_pkey ON public.encounter USING btree (id)`
- `idx_encounter_queue_number` · `CREATE INDEX idx_encounter_queue_number ON public.encounter USING btree (queue_number)`
- `idx_encounter_status` · `CREATE INDEX idx_encounter_status ON public.encounter USING btree (status)`
- `ix_encounter_waiting_order` · `CREATE INDEX ix_encounter_waiting_order ON public.encounter USING btree (created_at, id) WHERE ((status)::text = 'WAITING'::text)`
- `uk_encounter_id_appointment` · `CREATE UNIQUE INDEX uk_encounter_id_appointment ON public.encounter USING btree (id, appointment_id)`


### `exam_queue_state`

Con trỏ gọi và các bộ đếm điều phối hàng chờ theo ca.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `work_schedule_id` | `bigint` | Không | — |
| `normal_started` | `bigint` | Không | `0` |
| `normal_since_late` | `integer` | Không | `0` |
| `called_encounter_id` | `bigint` | Có | — |

**Ràng buộc**

- `exam_queue_state_called_encounter_id_fkey` · `FOREIGN KEY (called_encounter_id) REFERENCES encounter(id)`
- `exam_queue_state_normal_since_late_check` · `CHECK (((normal_since_late >= 0) AND (normal_since_late <= 2)))`
- `exam_queue_state_normal_started_check` · `CHECK ((normal_started >= 0))`
- `exam_queue_state_pkey` · `PRIMARY KEY (work_schedule_id)`
- `exam_queue_state_work_schedule_id_fkey` · `FOREIGN KEY (work_schedule_id) REFERENCES work_schedule(id)`

**Index**

- `exam_queue_state_pkey` · `CREATE UNIQUE INDEX exam_queue_state_pkey ON public.exam_queue_state USING btree (work_schedule_id)`


### `hospital`

Cơ sở y tế và các thông số vận hành đặt khám.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `code` | `character varying(20)` | Không | — |
| `name` | `character varying(255)` | Không | — |
| `level` | `character varying(20)` | Không | — |
| `province` | `character varying(100)` | Có | — |
| `address` | `character varying(300)` | Có | — |
| `hotline` | `character varying(20)` | Có | — |
| `email` | `character varying(255)` | Có | — |
| `logo_object_key` | `character varying(500)` | Có | — |
| `introduction` | `text` | Có | — |
| `morning_start` | `time without time zone` | Không | `'07:00:00'::time without time zone` |
| `morning_end` | `time without time zone` | Không | `'11:30:00'::time without time zone` |
| `afternoon_start` | `time without time zone` | Không | `'13:30:00'::time without time zone` |
| `afternoon_end` | `time without time zone` | Không | `'17:00:00'::time without time zone` |
| `working_days` | `character varying(20)` | Không | `'1,2,3,4,5,6'::character varying` |
| `slot_minutes` | `integer` | Không | `30` |
| `booking_weeks_ahead` | `integer` | Không | `4` |
| `cancel_before_hours` | `integer` | Không | `24` |
| `refund_percent` | `numeric(5,2)` | Không | `100` |
| `policy_text` | `text` | Có | — |
| `status` | `character varying(20)` | Không | `'ACTIVE'::character varying` |
| `suspend_reason` | `character varying(300)` | Có | — |
| `created_at` | `timestamp with time zone` | Không | `now()` |
| `updated_at` | `timestamp with time zone` | Có | — |
| `slot_capacity` | `integer` | Không | `3` |
| `online_percent` | `integer` | Không | `60` |

**Ràng buộc**

- `hospital_booking_weeks_ahead_check` · `CHECK (((booking_weeks_ahead >= 1) AND (booking_weeks_ahead <= 12)))`
- `hospital_check` · `CHECK (((morning_end > morning_start) AND (afternoon_start >= morning_end) AND (afternoon_end > afternoon_start)))`
- `hospital_check1` · `CHECK ((((status)::text <> 'SUSPENDED'::text) OR (suspend_reason IS NOT NULL)))`
- `hospital_code_key` · `UNIQUE (code)`
- `hospital_level_check` · `CHECK (((level)::text = ANY ((ARRAY['CENTRAL'::character varying, 'PROVINCIAL'::character varying, 'DISTRICT'::character varying])::text[])))`
- `hospital_online_percent_check` · `CHECK (((online_percent >= 0) AND (online_percent <= 100)))`
- `hospital_pkey` · `PRIMARY KEY (id)`
- `hospital_refund_percent_check` · `CHECK (((refund_percent >= (0)::numeric) AND (refund_percent <= (100)::numeric)))`
- `hospital_slot_capacity_check` · `CHECK (((slot_capacity >= 1) AND (slot_capacity <= 50)))`
- `hospital_slot_minutes_check` · `CHECK (((slot_minutes >= 5) AND (slot_minutes <= 120)))`
- `hospital_status_check` · `CHECK (((status)::text = ANY ((ARRAY['ACTIVE'::character varying, 'SUSPENDED'::character varying])::text[])))`

**Index**

- `hospital_code_key` · `CREATE UNIQUE INDEX hospital_code_key ON public.hospital USING btree (code)`
- `hospital_pkey` · `CREATE UNIQUE INDEX hospital_pkey ON public.hospital USING btree (id)`


### `hospital_medicine`

Danh mục thuốc theo cơ sở và số lượng tồn.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `medicine_id` | `bigint` | Không | — |
| `hospital_id` | `bigint` | Không | — |
| `total` | `integer` | Không | `0` |
| `created_at` | `timestamp with time zone` | Không | `now()` |
| `updated_at` | `timestamp with time zone` | Có | — |

**Ràng buộc**

- `fk_hospital_medicine_hospital_id` · `FOREIGN KEY (hospital_id) REFERENCES hospital(id)`
- `fk_hospital_medicine_medicine_id` · `FOREIGN KEY (medicine_id) REFERENCES medicine(id)`
- `hospital_medicine_hospital_id_medicine_id_key` · `UNIQUE (hospital_id, medicine_id)`
- `hospital_medicine_pkey` · `PRIMARY KEY (id)`
- `hospital_medicine_total_check` · `CHECK ((total >= 0))`

**Index**

- `hospital_medicine_hospital_id_medicine_id_key` · `CREATE UNIQUE INDEX hospital_medicine_hospital_id_medicine_id_key ON public.hospital_medicine USING btree (hospital_id, medicine_id)`
- `hospital_medicine_pkey` · `CREATE UNIQUE INDEX hospital_medicine_pkey ON public.hospital_medicine USING btree (id)`
- `idx_hospital_medicine_hospital_id` · `CREATE INDEX idx_hospital_medicine_hospital_id ON public.hospital_medicine USING btree (hospital_id)`
- `idx_hospital_medicine_hospital_id_total` · `CREATE INDEX idx_hospital_medicine_hospital_id_total ON public.hospital_medicine USING btree (hospital_id, total)`
- `idx_hospital_medicine_medicine_id` · `CREATE INDEX idx_hospital_medicine_medicine_id ON public.hospital_medicine USING btree (medicine_id)`


### `hospital_specialty`

Chuyên khoa được cơ sở triển khai.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `hospital_id` | `bigint` | Không | — |
| `specialty_id` | `bigint` | Không | — |
| `is_active` | `boolean` | Không | `true` |
| `created_at` | `timestamp with time zone` | Không | `now()` |

**Ràng buộc**

- `fk_hospital_specialty_hospital_id` · `FOREIGN KEY (hospital_id) REFERENCES hospital(id)`
- `fk_hospital_specialty_specialty_id` · `FOREIGN KEY (specialty_id) REFERENCES specialty(id)`
- `hospital_specialty_hospital_id_specialty_id_key` · `UNIQUE (hospital_id, specialty_id)`
- `hospital_specialty_pkey` · `PRIMARY KEY (id)`

**Index**

- `hospital_specialty_hospital_id_specialty_id_key` · `CREATE UNIQUE INDEX hospital_specialty_hospital_id_specialty_id_key ON public.hospital_specialty USING btree (hospital_id, specialty_id)`
- `hospital_specialty_pkey` · `CREATE UNIQUE INDEX hospital_specialty_pkey ON public.hospital_specialty USING btree (id)`
- `idx_hospital_specialty_hospital_id` · `CREATE INDEX idx_hospital_specialty_hospital_id ON public.hospital_specialty USING btree (hospital_id)`
- `idx_hospital_specialty_specialty_id` · `CREATE INDEX idx_hospital_specialty_specialty_id ON public.hospital_specialty USING btree (specialty_id)`


### `icd10`

Danh mục mã bệnh để định danh chẩn đoán.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `code` | `character varying(10)` | Không | — |
| `name` | `character varying(255)` | Không | — |

**Ràng buộc**

- `icd10_code_key` · `UNIQUE (code)`
- `icd10_pkey` · `PRIMARY KEY (id)`

**Index**

- `icd10_code_key` · `CREATE UNIQUE INDEX icd10_code_key ON public.icd10 USING btree (code)`
- `icd10_pkey` · `CREATE UNIQUE INDEX icd10_pkey ON public.icd10 USING btree (id)`


### `ingredient`

Danh mục hoạt chất phục vụ tra cứu và liên kết thuốc.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `name` | `character varying(255)` | Không | — |

**Ràng buộc**

- `ingredient_name_key` · `UNIQUE (name)`
- `ingredient_pkey` · `PRIMARY KEY (id)`

**Index**

- `ingredient_name_key` · `CREATE UNIQUE INDEX ingredient_name_key ON public.ingredient USING btree (name)`
- `ingredient_pkey` · `CREATE UNIQUE INDEX ingredient_pkey ON public.ingredient USING btree (id)`


### `invoice`

Khoản phải thu theo giai đoạn của lịch hoặc lượt khám.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `invoice_code` | `character varying(20)` | Không | — |
| `encounter_id` | `bigint` | Có | — |
| `total_amount` | `numeric(12,0)` | Không | — |
| `status` | `character varying(10)` | Không | `'UNPAID'::character varying` |
| `paid_date` | `timestamp with time zone` | Có | — |
| `created_at` | `timestamp with time zone` | Không | `now()` |
| `updated_at` | `timestamp with time zone` | Có | — |
| `kind` | `character varying(20)` | Không | `'LEGACY'::character varying` |
| `appointment_id` | `bigint` | Không | — |
| `consultation_credit` | `numeric(12,0)` | Không | `0` |
| `original_total_amount` | `numeric(12,0)` | Không | — |
| `insurance_discount_amount` | `numeric(12,0)` | Không | `0` |
| `insurance_discount_percent` | `integer` | Không | `0` |

**Ràng buộc**

- `ck_invoice_insurance_amounts` · `CHECK (((insurance_discount_amount >= (0)::numeric) AND (original_total_amount = (total_amount + insurance_discount_amount))))`
- `ck_invoice_kind` · `CHECK (((kind)::text = ANY ((ARRAY['LEGACY'::character varying, 'CONSULTATION'::character varying, 'CONSULTATION_ADJUST'::character varying, 'PARACLINICAL'::character varying])::text[])))`
- `ck_invoice_precheckin_kind` · `CHECK (((encounter_id IS NOT NULL) OR ((kind)::text = ANY ((ARRAY['CONSULTATION'::character varying, 'CONSULTATION_ADJUST'::character varying])::text[]))))`
- `ck_invoice_status` · `CHECK (((status)::text = ANY ((ARRAY['UNPAID'::character varying, 'PAID'::character varying, 'CANCELLED'::character varying])::text[])))`
- `fk_invoice_appointment` · `FOREIGN KEY (appointment_id) REFERENCES appointment(id)`
- `fk_invoice_encounter_appointment` · `FOREIGN KEY (encounter_id, appointment_id) REFERENCES encounter(id, appointment_id)`
- `fk_invoice_encounter_id` · `FOREIGN KEY (encounter_id) REFERENCES encounter(id)`
- `invoice_check` · `CHECK ((((status)::text <> 'PAID'::text) OR (paid_date IS NOT NULL)))`
- `invoice_consultation_credit_check` · `CHECK ((consultation_credit >= (0)::numeric))`
- `invoice_insurance_discount_percent_check` · `CHECK ((insurance_discount_percent = ANY (ARRAY[0, 80])))`
- `invoice_invoice_code_key` · `UNIQUE (invoice_code)`
- `invoice_pkey` · `PRIMARY KEY (id)`
- `invoice_total_amount_check` · `CHECK ((total_amount >= (0)::numeric))`
- `uk_invoice_id_appointment` · `UNIQUE (id, appointment_id)`
- `uk_invoice_id_encounter` · `UNIQUE (id, encounter_id)`

**Index**

- `idx_invoice_appointment` · `CREATE INDEX idx_invoice_appointment ON public.invoice USING btree (appointment_id)`
- `idx_invoice_encounter_id` · `CREATE INDEX idx_invoice_encounter_id ON public.invoice USING btree (encounter_id)`
- `invoice_invoice_code_key` · `CREATE UNIQUE INDEX invoice_invoice_code_key ON public.invoice USING btree (invoice_code)`
- `invoice_pkey` · `CREATE UNIQUE INDEX invoice_pkey ON public.invoice USING btree (id)`
- `uk_invoice_active_consultation` · `CREATE UNIQUE INDEX uk_invoice_active_consultation ON public.invoice USING btree (appointment_id) WHERE (((kind)::text = 'CONSULTATION'::text) AND ((status)::text <> 'CANCELLED'::text))`
- `uk_invoice_id_appointment` · `CREATE UNIQUE INDEX uk_invoice_id_appointment ON public.invoice USING btree (id, appointment_id)`
- `uk_invoice_id_encounter` · `CREATE UNIQUE INDEX uk_invoice_id_encounter ON public.invoice USING btree (id, encounter_id)`


### `lab_parameter`

Định nghĩa chỉ số của dịch vụ xét nghiệm.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `service_id` | `bigint` | Không | — |
| `code` | `character varying(20)` | Có | — |
| `name` | `character varying(255)` | Không | — |
| `unit` | `character varying(50)` | Có | — |
| `reference_low` | `numeric(12,4)` | Có | — |
| `reference_high` | `numeric(12,4)` | Có | — |
| `display_order` | `integer` | Không | `0` |

**Ràng buộc**

- `fk_lab_parameter_service_id` · `FOREIGN KEY (service_id) REFERENCES service(id)`
- `lab_parameter_pkey` · `PRIMARY KEY (id)`
- `lab_parameter_service_id_name_key` · `UNIQUE (service_id, name)`

**Index**

- `idx_lab_parameter_service_id` · `CREATE INDEX idx_lab_parameter_service_id ON public.lab_parameter USING btree (service_id)`
- `lab_parameter_pkey` · `CREATE UNIQUE INDEX lab_parameter_pkey ON public.lab_parameter USING btree (id)`
- `lab_parameter_service_id_name_key` · `CREATE UNIQUE INDEX lab_parameter_service_id_name_key ON public.lab_parameter USING btree (service_id, name)`


### `lab_result_value`

Kết quả đo từng chỉ số trên chỉ định.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `ordered_service_id` | `bigint` | Không | — |
| `lab_parameter_id` | `bigint` | Không | — |
| `value` | `numeric(12,4)` | Có | — |
| `value_text` | `character varying(100)` | Có | — |
| `is_abnormal` | `boolean` | Có | — |
| `created_at` | `timestamp with time zone` | Không | `now()` |

**Ràng buộc**

- `fk_lab_result_value_lab_parameter_id` · `FOREIGN KEY (lab_parameter_id) REFERENCES lab_parameter(id)`
- `fk_lab_result_value_ordered_service_id` · `FOREIGN KEY (ordered_service_id) REFERENCES ordered_service(id)`
- `lab_result_value_check` · `CHECK (((value IS NOT NULL) OR (value_text IS NOT NULL)))`
- `lab_result_value_ordered_service_id_lab_parameter_id_key` · `UNIQUE (ordered_service_id, lab_parameter_id)`
- `lab_result_value_pkey` · `PRIMARY KEY (id)`

**Index**

- `idx_lab_result_value_lab_parameter_id` · `CREATE INDEX idx_lab_result_value_lab_parameter_id ON public.lab_result_value USING btree (lab_parameter_id)`
- `idx_lab_result_value_ordered_service_id` · `CREATE INDEX idx_lab_result_value_ordered_service_id ON public.lab_result_value USING btree (ordered_service_id)`
- `lab_result_value_ordered_service_id_lab_parameter_id_key` · `CREATE UNIQUE INDEX lab_result_value_ordered_service_id_lab_parameter_id_key ON public.lab_result_value USING btree (ordered_service_id, lab_parameter_id)`
- `lab_result_value_pkey` · `CREATE UNIQUE INDEX lab_result_value_pkey ON public.lab_result_value USING btree (id)`


### `medicine`

Danh mục thuốc dùng chung.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `code` | `character varying(30)` | Không | — |
| `name` | `character varying(255)` | Không | — |
| `strength` | `character varying(255)` | Có | — |
| `route` | `character varying(100)` | Có | — |
| `is_active` | `boolean` | Không | `true` |
| `dosage_form` | `character varying(150)` | Có | — |

**Ràng buộc**

- `medicine_code_key` · `UNIQUE (code)`
- `medicine_pkey` · `PRIMARY KEY (id)`

**Index**

- `medicine_code_key` · `CREATE UNIQUE INDEX medicine_code_key ON public.medicine USING btree (code)`
- `medicine_pkey` · `CREATE UNIQUE INDEX medicine_pkey ON public.medicine USING btree (id)`


### `medicine_ingredient`

Thành phần hoạt chất của thuốc.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `medicine_id` | `bigint` | Không | — |
| `ingredient_id` | `bigint` | Không | — |
| `strength` | `character varying(50)` | Có | — |

**Ràng buộc**

- `fk_medicine_ingredient_ingredient_id` · `FOREIGN KEY (ingredient_id) REFERENCES ingredient(id)`
- `fk_medicine_ingredient_medicine_id` · `FOREIGN KEY (medicine_id) REFERENCES medicine(id)`
- `medicine_ingredient_medicine_id_ingredient_id_key` · `UNIQUE (medicine_id, ingredient_id)`
- `medicine_ingredient_pkey` · `PRIMARY KEY (id)`

**Index**

- `idx_medicine_ingredient_ingredient_id` · `CREATE INDEX idx_medicine_ingredient_ingredient_id ON public.medicine_ingredient USING btree (ingredient_id)`
- `idx_medicine_ingredient_medicine_id` · `CREATE INDEX idx_medicine_ingredient_medicine_id ON public.medicine_ingredient USING btree (medicine_id)`
- `medicine_ingredient_medicine_id_ingredient_id_key` · `CREATE UNIQUE INDEX medicine_ingredient_medicine_id_ingredient_id_key ON public.medicine_ingredient USING btree (medicine_id, ingredient_id)`
- `medicine_ingredient_pkey` · `CREATE UNIQUE INDEX medicine_ingredient_pkey ON public.medicine_ingredient USING btree (id)`


### `notification`

Thông báo cho tài khoản, trạng thái đọc và dữ liệu điều hướng.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `account_id` | `bigint` | Không | — |
| `patient_id` | `bigint` | Không | — |
| `hospital_id` | `bigint` | Có | — |
| `encounter_id` | `bigint` | Có | — |
| `ordered_service_id` | `bigint` | Có | — |
| `room_id` | `bigint` | Có | — |
| `type` | `character varying(40)` | Không | — |
| `title` | `character varying(150)` | Không | — |
| `message` | `character varying(500)` | Không | — |
| `action_url` | `character varying(500)` | Có | — |
| `read_at` | `timestamp with time zone` | Có | — |
| `created_at` | `timestamp with time zone` | Không | `now()` |
| `cls_round_key` | `bigint` | Không | `0` |

**Ràng buộc**

- `fk_notification_account_id` · `FOREIGN KEY (account_id) REFERENCES account(id)`
- `fk_notification_encounter_id` · `FOREIGN KEY (encounter_id) REFERENCES encounter(id)`
- `fk_notification_hospital_id` · `FOREIGN KEY (hospital_id) REFERENCES hospital(id)`
- `fk_notification_ordered_service_id` · `FOREIGN KEY (ordered_service_id) REFERENCES ordered_service(id)`
- `fk_notification_patient_id` · `FOREIGN KEY (patient_id) REFERENCES patient(id)`
- `fk_notification_room_id` · `FOREIGN KEY (room_id) REFERENCES room(id)`
- `notification_pkey` · `PRIMARY KEY (id)`
- `notification_type_check` · `CHECK (((type)::text = ANY ((ARRAY['CLS_ORDER_CREATED'::character varying, 'CLS_ROOM_ASSIGNED'::character varying, 'CLS_RESULT_AVAILABLE'::character varying, 'RETURN_TO_ORIGINAL_ROOM'::character varying, 'SYSTEM_MESSAGE'::character varying])::text[])))`

**Index**

- `idx_notification_account_created` · `CREATE INDEX idx_notification_account_created ON public.notification USING btree (account_id, created_at DESC)`
- `idx_notification_account_unread` · `CREATE INDEX idx_notification_account_unread ON public.notification USING btree (account_id, created_at DESC) WHERE (read_at IS NULL)`
- `notification_pkey` · `CREATE UNIQUE INDEX notification_pkey ON public.notification USING btree (id)`
- `uq_notification_cls_result` · `CREATE UNIQUE INDEX uq_notification_cls_result ON public.notification USING btree (account_id, type, ordered_service_id) WHERE (ordered_service_id IS NOT NULL)`
- `uq_notification_return_room` · `CREATE UNIQUE INDEX uq_notification_return_room ON public.notification USING btree (account_id, type, encounter_id, cls_round_key) WHERE ((type)::text = 'RETURN_TO_ORIGINAL_ROOM'::text)`


### `ordered_service`

Chỉ định cận lâm sàng, nơi thực hiện, vòng chỉ định và tiến độ.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `encounter_id` | `bigint` | Không | — |
| `service_id` | `bigint` | Không | — |
| `status` | `character varying(20)` | Không | `'ORDERED'::character varying` |
| `clinical_note` | `character varying(500)` | Có | — |
| `ordered_date` | `timestamp with time zone` | Không | `now()` |
| `completed_date` | `timestamp with time zone` | Có | — |
| `detailed_price` | `numeric(12,0)` | Không | — |
| `findings` | `text` | Có | — |
| `conclusion` | `text` | Có | — |
| `created_at` | `timestamp with time zone` | Không | `now()` |
| `updated_at` | `timestamp with time zone` | Có | — |
| `room_id` | `bigint` | Có | — |
| `performed_date` | `timestamp with time zone` | Có | — |
| `request_key` | `uuid` | Có | — |
| `request_position` | `integer` | Có | — |
| `invoice_id` | `bigint` | Có | — |
| `requested_room_type` | `character varying(20)` | Có | — |
| `original_price` | `numeric(12,0)` | Không | — |
| `insurance_discount_percent` | `integer` | Không | `0` |
| `queue_status` | `character varying(20)` | Không | `'WAITING'::character varying` |
| `queue_position` | `bigint` | Có | — |
| `queue_called_at` | `timestamp with time zone` | Có | — |

**Ràng buộc**

- `ck_order_original_price` · `CHECK ((original_price >= detailed_price))`
- `fk_order_invoice_encounter` · `FOREIGN KEY (invoice_id, encounter_id) REFERENCES invoice(id, encounter_id)`
- `fk_ordered_service_encounter_id` · `FOREIGN KEY (encounter_id) REFERENCES encounter(id)`
- `fk_ordered_service_service_id` · `FOREIGN KEY (service_id) REFERENCES service(id)`
- `ordered_service_check` · `CHECK ((((status)::text <> 'COMPLETED'::text) OR (completed_date IS NOT NULL)))`
- `ordered_service_detailed_price_check` · `CHECK ((detailed_price >= (0)::numeric))`
- `ordered_service_insurance_discount_percent_check` · `CHECK ((insurance_discount_percent = ANY (ARRAY[0, 80])))`
- `ordered_service_pkey` · `PRIMARY KEY (id)`
- `ordered_service_queue_status_check` · `CHECK (((queue_status)::text = ANY ((ARRAY['WAITING'::character varying, 'CALLED'::character varying, 'ABSENT'::character varying, 'ADMITTED'::character varying])::text[])))`
- `ordered_service_room_id_fkey` · `FOREIGN KEY (room_id) REFERENCES room(id)`
- `ordered_service_status_check` · `CHECK (((status)::text = ANY ((ARRAY['ORDERED'::character varying, 'IN_PROGRESS'::character varying, 'WAITING_RESULT'::character varying, 'COMPLETED'::character varying, 'CANCELLED'::character varying])::text[])))`

**Index**

- `idx_ordered_service_encounter_id` · `CREATE INDEX idx_ordered_service_encounter_id ON public.ordered_service USING btree (encounter_id)`
- `idx_ordered_service_invoice` · `CREATE INDEX idx_ordered_service_invoice ON public.ordered_service USING btree (invoice_id)`
- `idx_ordered_service_room_queue` · `CREATE INDEX idx_ordered_service_room_queue ON public.ordered_service USING btree (room_id, status, queue_position, encounter_id)`
- `idx_ordered_service_service_id` · `CREATE INDEX idx_ordered_service_service_id ON public.ordered_service USING btree (service_id)`
- `ix_ordered_service_room_load` · `CREATE INDEX ix_ordered_service_room_load ON public.ordered_service USING btree (room_id, encounter_id) WHERE ((status)::text = ANY ((ARRAY['ORDERED'::character varying, 'IN_PROGRESS'::character varying])::text[]))`
- `ordered_service_pkey` · `CREATE UNIQUE INDEX ordered_service_pkey ON public.ordered_service USING btree (id)`
- `ux_ordered_service_request` · `CREATE UNIQUE INDEX ux_ordered_service_request ON public.ordered_service USING btree (encounter_id, request_key, request_position) WHERE (request_key IS NOT NULL)`


### `patient`

Hồ sơ người khám, định danh được che/băm/mã hóa.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `patient_code` | `character varying(20)` | Không | — |
| `full_name` | `character varying(255)` | Không | — |
| `dob` | `date` | Không | — |
| `gender` | `character varying(10)` | Không | — |
| `address` | `character varying(300)` | Có | — |
| `insurance_no` | `character varying(20)` | Có | — |
| `hashed_national_id` | `character varying(64)` | Không | — |
| `masked_national_id` | `character varying(20)` | Có | — |
| `encrypted_national_id` | `character varying(255)` | Có | — |
| `hashed_phone` | `character varying(64)` | Có | — |
| `masked_phone` | `character varying(20)` | Có | — |
| `encrypted_phone` | `character varying(255)` | Có | — |
| `status` | `character varying(20)` | Không | `'UNVERIFIED'::character varying` |
| `created_at` | `timestamp with time zone` | Không | `now()` |
| `updated_at` | `timestamp with time zone` | Có | — |

**Ràng buộc**

- `patient_gender_check` · `CHECK (((gender)::text = ANY ((ARRAY['MALE'::character varying, 'FEMALE'::character varying, 'OTHER'::character varying])::text[])))`
- `patient_hashed_national_id_key` · `UNIQUE (hashed_national_id)`
- `patient_patient_code_key` · `UNIQUE (patient_code)`
- `patient_pkey` · `PRIMARY KEY (id)`
- `patient_status_check` · `CHECK (((status)::text = ANY ((ARRAY['VERIFIED'::character varying, 'UNVERIFIED'::character varying])::text[])))`

**Index**

- `patient_hashed_national_id_key` · `CREATE UNIQUE INDEX patient_hashed_national_id_key ON public.patient USING btree (hashed_national_id)`
- `patient_patient_code_key` · `CREATE UNIQUE INDEX patient_patient_code_key ON public.patient USING btree (patient_code)`
- `patient_pkey` · `CREATE UNIQUE INDEX patient_pkey ON public.patient USING btree (id)`


### `patient_allergy`

Dị ứng của người khám và tình trạng xác minh.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `patient_id` | `bigint` | Không | — |
| `ingredient_id` | `bigint` | Có | — |
| `name` | `character varying(255)` | Không | — |
| `type` | `character varying(10)` | Không | — |
| `reaction` | `character varying(255)` | Có | — |
| `source` | `character varying(10)` | Không | — |
| `is_verified` | `boolean` | Không | `false` |
| `created_at` | `timestamp with time zone` | Không | `now()` |
| `updated_at` | `timestamp with time zone` | Có | — |
| `note` | `character varying(200)` | Có | — |

**Ràng buộc**

- `fk_patient_allergy_ingredient_id` · `FOREIGN KEY (ingredient_id) REFERENCES ingredient(id)`
- `fk_patient_allergy_patient_id` · `FOREIGN KEY (patient_id) REFERENCES patient(id)`
- `patient_allergy_check` · `CHECK (((ingredient_id IS NULL) OR ((type)::text = 'DRUG'::text)))`
- `patient_allergy_pkey` · `PRIMARY KEY (id)`
- `patient_allergy_source_check` · `CHECK (((source)::text = ANY ((ARRAY['PATIENT'::character varying, 'DOCTOR'::character varying])::text[])))`
- `patient_allergy_type_check` · `CHECK (((type)::text = ANY ((ARRAY['FOOD'::character varying, 'DRUG'::character varying, 'OTHER'::character varying])::text[])))`

**Index**

- `idx_patient_allergy_ingredient_id` · `CREATE INDEX idx_patient_allergy_ingredient_id ON public.patient_allergy USING btree (ingredient_id)`
- `idx_patient_allergy_patient_id` · `CREATE INDEX idx_patient_allergy_patient_id ON public.patient_allergy USING btree (patient_id)`
- `patient_allergy_pkey` · `CREATE UNIQUE INDEX patient_allergy_pkey ON public.patient_allergy USING btree (id)`


### `patient_condition`

Bệnh nền hoặc tiền sử của người khám.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `patient_id` | `bigint` | Không | — |
| `icd10_id` | `bigint` | Có | — |
| `name` | `character varying(255)` | Không | — |
| `source` | `character varying(10)` | Không | — |
| `diagnosed_year` | `smallint` | Có | — |
| `has_recovered` | `boolean` | Không | `false` |
| `is_verified` | `boolean` | Không | `false` |
| `created_at` | `timestamp with time zone` | Không | `now()` |
| `updated_at` | `timestamp with time zone` | Có | — |
| `note` | `character varying(200)` | Có | — |

**Ràng buộc**

- `fk_patient_condition_icd10_id` · `FOREIGN KEY (icd10_id) REFERENCES icd10(id)`
- `fk_patient_condition_patient_id` · `FOREIGN KEY (patient_id) REFERENCES patient(id)`
- `patient_condition_pkey` · `PRIMARY KEY (id)`
- `patient_condition_source_check` · `CHECK (((source)::text = ANY ((ARRAY['PATIENT'::character varying, 'DOCTOR'::character varying])::text[])))`

**Index**

- `idx_patient_condition_icd10_id` · `CREATE INDEX idx_patient_condition_icd10_id ON public.patient_condition USING btree (icd10_id)`
- `idx_patient_condition_patient_id` · `CREATE INDEX idx_patient_condition_patient_id ON public.patient_condition USING btree (patient_id)`
- `patient_condition_pkey` · `CREATE UNIQUE INDEX patient_condition_pkey ON public.patient_condition USING btree (id)`


### `payment_refund`

Theo dõi khoản cần hoàn và việc đối soát.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `appointment_id` | `bigint` | Không | — |
| `invoice_id` | `bigint` | Không | — |
| `transaction_id` | `bigint` | Không | — |
| `amount` | `numeric(12,0)` | Không | — |
| `reason_type` | `character varying(30)` | Không | — |
| `reason` | `character varying(500)` | Không | — |
| `status` | `character varying(12)` | Không | `'PENDING'::character varying` |
| `request_id` | `character varying(32)` | Không | — |
| `provider_refund_id` | `character varying(100)` | Có | — |
| `provider_refund_date` | `timestamp with time zone` | Có | — |
| `created_by` | `bigint` | Có | — |
| `processed_by` | `bigint` | Có | — |
| `created_at` | `timestamp with time zone` | Không | `now()` |
| `processed_at` | `timestamp with time zone` | Có | — |
| `last_queried_at` | `timestamp with time zone` | Có | — |

**Ràng buộc**

- `fk_refund_transaction_invoice` · `FOREIGN KEY (transaction_id, invoice_id) REFERENCES transaction(id, invoice_id)`
- `payment_refund_amount_check` · `CHECK ((amount > (0)::numeric))`
- `payment_refund_appointment_id_fkey` · `FOREIGN KEY (appointment_id) REFERENCES appointment(id)`
- `payment_refund_check` · `CHECK ((((status)::text <> 'SUCCESS'::text) OR (processed_at IS NOT NULL)))`
- `payment_refund_created_by_fkey` · `FOREIGN KEY (created_by) REFERENCES account(id)`
- `payment_refund_invoice_id_appointment_id_fkey` · `FOREIGN KEY (invoice_id, appointment_id) REFERENCES invoice(id, appointment_id)`
- `payment_refund_pkey` · `PRIMARY KEY (id)`
- `payment_refund_processed_by_fkey` · `FOREIGN KEY (processed_by) REFERENCES account(id)`
- `payment_refund_reason_type_check` · `CHECK (((reason_type)::text = ANY ((ARRAY['CONSULTATION_CHANGE'::character varying, 'DUPLICATE_PAYMENT'::character varying, 'CANCELLED_PAYMENT'::character varying])::text[])))`
- `payment_refund_request_id_key` · `UNIQUE (request_id)`
- `payment_refund_status_check` · `CHECK (((status)::text = ANY ((ARRAY['PENDING'::character varying, 'PROCESSING'::character varying, 'SUCCESS'::character varying, 'FAILED'::character varying])::text[])))`
- `payment_refund_transaction_id_fkey` · `FOREIGN KEY (transaction_id) REFERENCES transaction(id)`

**Index**

- `idx_payment_refund_appointment` · `CREATE INDEX idx_payment_refund_appointment ON public.payment_refund USING btree (appointment_id)`
- `idx_payment_refund_transaction` · `CREATE INDEX idx_payment_refund_transaction ON public.payment_refund USING btree (transaction_id)`
- `idx_refund_processing` · `CREATE INDEX idx_refund_processing ON public.payment_refund USING btree (last_queried_at, id) WHERE ((status)::text = 'PROCESSING'::text)`
- `payment_refund_pkey` · `CREATE UNIQUE INDEX payment_refund_pkey ON public.payment_refund USING btree (id)`
- `payment_refund_request_id_key` · `CREATE UNIQUE INDEX payment_refund_request_id_key ON public.payment_refund USING btree (request_id)`


### `prescribed_medicine`

Dòng thuốc trong đơn, liều và chỉ dẫn sử dụng.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `prescription_id` | `bigint` | Không | — |
| `hospital_medicine_id` | `bigint` | Không | — |
| `quantity` | `integer` | Không | — |
| `dosage` | `character varying(255)` | Không | — |
| `usage_instruction` | `character varying(300)` | Có | — |
| `duration_days` | `integer` | Có | — |

**Ràng buộc**

- `fk_prescribed_medicine_hospital_medicine_id` · `FOREIGN KEY (hospital_medicine_id) REFERENCES hospital_medicine(id)`
- `fk_prescribed_medicine_prescription_id` · `FOREIGN KEY (prescription_id) REFERENCES prescription(id)`
- `prescribed_medicine_duration_days_check` · `CHECK (((duration_days IS NULL) OR (duration_days > 0)))`
- `prescribed_medicine_pkey` · `PRIMARY KEY (id)`
- `prescribed_medicine_prescription_id_hospital_medicine_id_key` · `UNIQUE (prescription_id, hospital_medicine_id)`
- `prescribed_medicine_quantity_check` · `CHECK ((quantity > 0))`

**Index**

- `idx_prescribed_medicine_hospital_medicine_id` · `CREATE INDEX idx_prescribed_medicine_hospital_medicine_id ON public.prescribed_medicine USING btree (hospital_medicine_id)`
- `idx_prescribed_medicine_prescription_id` · `CREATE INDEX idx_prescribed_medicine_prescription_id ON public.prescribed_medicine USING btree (prescription_id)`
- `prescribed_medicine_pkey` · `CREATE UNIQUE INDEX prescribed_medicine_pkey ON public.prescribed_medicine USING btree (id)`
- `prescribed_medicine_prescription_id_hospital_medicine_id_key` · `CREATE UNIQUE INDEX prescribed_medicine_prescription_id_hospital_medicine_id_key ON public.prescribed_medicine USING btree (prescription_id, hospital_medicine_id)`


### `prescription`

Đơn thuốc gắn với lượt khám và lời dặn.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `encounter_id` | `bigint` | Không | — |
| `prescripted_date` | `timestamp with time zone` | Không | `now()` |
| `note` | `character varying(500)` | Có | — |

**Ràng buộc**

- `fk_prescription_encounter_id` · `FOREIGN KEY (encounter_id) REFERENCES encounter(id)`
- `prescription_encounter_id_key` · `UNIQUE (encounter_id)`
- `prescription_pkey` · `PRIMARY KEY (id)`

**Index**

- `prescription_encounter_id_key` · `CREATE UNIQUE INDEX prescription_encounter_id_key ON public.prescription USING btree (encounter_id)`
- `prescription_pkey` · `CREATE UNIQUE INDEX prescription_pkey ON public.prescription USING btree (id)`


### `rank`

Danh mục trình độ bác sĩ.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `code` | `character varying(20)` | Không | — |
| `name` | `character varying(100)` | Không | — |
| `rank_order` | `integer` | Không | — |

**Ràng buộc**

- `rank_code_key` · `UNIQUE (code)`
- `rank_pkey` · `PRIMARY KEY (id)`

**Index**

- `rank_code_key` · `CREATE UNIQUE INDEX rank_code_key ON public.rank USING btree (code)`
- `rank_pkey` · `CREATE UNIQUE INDEX rank_pkey ON public.rank USING btree (id)`


### `rank_price`

Giá khám theo trình độ và cơ sở.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `rank_id` | `bigint` | Không | — |
| `hospital_id` | `bigint` | Không | — |
| `price` | `numeric(12,0)` | Không | — |
| `created_at` | `timestamp with time zone` | Không | `now()` |
| `updated_at` | `timestamp with time zone` | Có | — |

**Ràng buộc**

- `fk_rank_price_hospital_id` · `FOREIGN KEY (hospital_id) REFERENCES hospital(id)`
- `fk_rank_price_rank_id` · `FOREIGN KEY (rank_id) REFERENCES rank(id)`
- `rank_price_hospital_id_rank_id_key` · `UNIQUE (hospital_id, rank_id)`
- `rank_price_pkey` · `PRIMARY KEY (id)`
- `rank_price_price_check` · `CHECK ((price > (0)::numeric))`

**Index**

- `idx_rank_price_hospital_id` · `CREATE INDEX idx_rank_price_hospital_id ON public.rank_price USING btree (hospital_id)`
- `idx_rank_price_rank_id` · `CREATE INDEX idx_rank_price_rank_id ON public.rank_price USING btree (rank_id)`
- `rank_price_hospital_id_rank_id_key` · `CREATE UNIQUE INDEX rank_price_hospital_id_rank_id_key ON public.rank_price USING btree (hospital_id, rank_id)`
- `rank_price_pkey` · `CREATE UNIQUE INDEX rank_price_pkey ON public.rank_price USING btree (id)`


### `record_access_revocation`

Ghi nhận thu hồi quyền xem bệnh sử theo lượt điều trị.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `encounter_id` | `bigint` | Không | — |
| `account_id` | `bigint` | Không | — |
| `revoked_at` | `timestamp with time zone` | Không | `now()` |

**Ràng buộc**

- `record_access_revocation_account_id_fkey` · `FOREIGN KEY (account_id) REFERENCES account(id)`
- `record_access_revocation_encounter_id_fkey` · `FOREIGN KEY (encounter_id) REFERENCES encounter(id)`
- `record_access_revocation_pkey` · `PRIMARY KEY (encounter_id)`

**Index**

- `idx_record_access_revocation_account` · `CREATE INDEX idx_record_access_revocation_account ON public.record_access_revocation USING btree (account_id)`
- `record_access_revocation_pkey` · `CREATE UNIQUE INDEX record_access_revocation_pkey ON public.record_access_revocation USING btree (encounter_id)`


### `role`

Danh mục quyền theo vai trò nghiệp vụ.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `code` | `character varying(30)` | Không | — |
| `name` | `character varying(100)` | Không | — |

**Ràng buộc**

- `role_code_check` · `CHECK (((code)::text = ANY ((ARRAY['PATIENT'::character varying, 'RECEPTIONIST'::character varying, 'DOCTOR'::character varying, 'PARACLINICAL_TECHNICIAN'::character varying, 'PHARMACIST'::character varying, 'HOSPITAL_LEADER'::character varying, 'DEPARTMENT_HEAD'::character varying, 'HOSPITAL_ADMIN'::character varying, 'SUPER_ADMIN'::character varying])::text[])))`
- `role_code_key` · `UNIQUE (code)`
- `role_pkey` · `PRIMARY KEY (id)`

**Index**

- `role_code_key` · `CREATE UNIQUE INDEX role_code_key ON public.role USING btree (code)`
- `role_pkey` · `CREATE UNIQUE INDEX role_pkey ON public.role USING btree (id)`


### `room`

Phòng thực hiện tại từng cơ sở, loại phòng và cấu hình khám.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `hospital_id` | `bigint` | Không | — |
| `code` | `character varying(20)` | Không | — |
| `name` | `character varying(255)` | Không | — |
| `location` | `character varying(255)` | Có | — |
| `room_type` | `character varying(20)` | Không | — |
| `max_patients_per_slot` | `integer` | Có | — |
| `slot_minutes` | `integer` | Có | — |
| `is_active` | `boolean` | Không | `true` |
| `created_at` | `timestamp with time zone` | Không | `now()` |
| `updated_at` | `timestamp with time zone` | Có | — |
| `service_type` | `character varying(10)` | Có | — |
| `specialty_id` | `bigint` | Có | — |
| `primary_technician_id` | `bigint` | Có | — |

**Ràng buộc**

- `ck_room_exam_details` · `CHECK ((((room_type)::text <> 'EXAM'::text) OR ((service_type IS NOT NULL) AND (specialty_id IS NOT NULL))))`
- `ck_room_primary_technician_cls` · `CHECK (((primary_technician_id IS NULL) OR ((room_type)::text = ANY ((ARRAY['XRAY'::character varying, 'CT'::character varying, 'MRI'::character varying, 'ULTRASOUND'::character varying, 'LAB'::character varying, 'PROCEDURE'::character varying])::text[]))))`
- `fk_room_hospital_id` · `FOREIGN KEY (hospital_id) REFERENCES hospital(id)`
- `fk_room_primary_technician_hospital` · `FOREIGN KEY (primary_technician_id, hospital_id) REFERENCES staff(id, hospital_id)`
- `fk_room_specialty_id` · `FOREIGN KEY (specialty_id) REFERENCES specialty(id)`
- `room_hospital_id_code_key` · `UNIQUE (hospital_id, code)`
- `room_max_patients_per_slot_check` · `CHECK (((max_patients_per_slot >= 1) AND (max_patients_per_slot <= 50)))`
- `room_pkey` · `PRIMARY KEY (id)`
- `room_room_type_check` · `CHECK (((room_type)::text = ANY ((ARRAY['EXAM'::character varying, 'XRAY'::character varying, 'CT'::character varying, 'MRI'::character varying, 'ULTRASOUND'::character varying, 'LAB'::character varying, 'PROCEDURE'::character varying, 'RECEPTION'::character varying, 'CASHIER'::character varying, 'PHARMACY'::character varying])::text[])))`
- `room_service_type_check` · `CHECK (((service_type)::text = ANY ((ARRAY['BHYT'::character varying, 'SERVICE'::character varying])::text[])))`
- `room_slot_minutes_check` · `CHECK (((slot_minutes IS NULL) OR ((slot_minutes >= 5) AND (slot_minutes <= 120))))`

**Index**

- `idx_room_hospital_id` · `CREATE INDEX idx_room_hospital_id ON public.room USING btree (hospital_id)`
- `ix_room_hospital_specialty` · `CREATE INDEX ix_room_hospital_specialty ON public.room USING btree (hospital_id, specialty_id)`
- `ix_room_primary_technician` · `CREATE INDEX ix_room_primary_technician ON public.room USING btree (primary_technician_id) WHERE (primary_technician_id IS NOT NULL)`
- `room_hospital_id_code_key` · `CREATE UNIQUE INDEX room_hospital_id_code_key ON public.room USING btree (hospital_id, code)`
- `room_pkey` · `CREATE UNIQUE INDEX room_pkey ON public.room USING btree (id)`


### `room_service`

Liên kết dịch vụ với phòng thực hiện.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `room_id` | `bigint` | Không | — |
| `service_id` | `bigint` | Không | — |
| `is_active` | `boolean` | Không | `true` |
| `created_at` | `timestamp with time zone` | Không | `now()` |
| `updated_at` | `timestamp with time zone` | Có | — |

**Ràng buộc**

- `room_service_pkey` · `PRIMARY KEY (id)`
- `room_service_room_id_fkey` · `FOREIGN KEY (room_id) REFERENCES room(id)`
- `room_service_service_id_fkey` · `FOREIGN KEY (service_id) REFERENCES service(id)`
- `uk_room_service_room_service` · `UNIQUE (room_id, service_id)`

**Index**

- `ix_room_service_service_room` · `CREATE INDEX ix_room_service_service_room ON public.room_service USING btree (service_id, room_id)`
- `room_service_pkey` · `CREATE UNIQUE INDEX room_service_pkey ON public.room_service USING btree (id)`
- `uk_room_service_room_service` · `CREATE UNIQUE INDEX uk_room_service_room_service ON public.room_service USING btree (room_id, service_id)`


### `service`

Danh mục dịch vụ, giá và phạm vi áp dụng.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `hospital_id` | `bigint` | Không | — |
| `service_category_id` | `bigint` | Không | — |
| `code` | `character varying(20)` | Không | — |
| `name` | `character varying(255)` | Không | — |
| `price` | `numeric(12,0)` | Không | — |
| `description` | `text` | Có | — |
| `is_active` | `boolean` | Không | `true` |
| `created_at` | `timestamp with time zone` | Không | `now()` |
| `updated_at` | `timestamp with time zone` | Có | — |
| `room_type` | `character varying(20)` | Có | — |

**Ràng buộc**

- `fk_service_hospital_id` · `FOREIGN KEY (hospital_id) REFERENCES hospital(id)`
- `fk_service_service_category_id` · `FOREIGN KEY (service_category_id) REFERENCES service_category(id)`
- `service_hospital_id_code_key` · `UNIQUE (hospital_id, code)`
- `service_pkey` · `PRIMARY KEY (id)`
- `service_price_check` · `CHECK ((price >= (0)::numeric))`

**Index**

- `idx_service_hospital_id` · `CREATE INDEX idx_service_hospital_id ON public.service USING btree (hospital_id)`
- `idx_service_service_category_id` · `CREATE INDEX idx_service_service_category_id ON public.service USING btree (service_category_id)`
- `service_hospital_id_code_key` · `CREATE UNIQUE INDEX service_hospital_id_code_key ON public.service USING btree (hospital_id, code)`
- `service_pkey` · `CREATE UNIQUE INDEX service_pkey ON public.service USING btree (id)`


### `service_category`

Nhóm dịch vụ y tế.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `service_category_id` | `bigint` | Có | — |
| `code` | `character varying(20)` | Không | — |
| `name` | `character varying(255)` | Không | — |
| `is_active` | `boolean` | Không | `true` |

**Ràng buộc**

- `fk_service_category_service_category_id` · `FOREIGN KEY (service_category_id) REFERENCES service_category(id)`
- `service_category_code_key` · `UNIQUE (code)`
- `service_category_pkey` · `PRIMARY KEY (id)`

**Index**

- `idx_service_category_service_category_id` · `CREATE INDEX idx_service_category_service_category_id ON public.service_category USING btree (service_category_id)`
- `service_category_code_key` · `CREATE UNIQUE INDEX service_category_code_key ON public.service_category USING btree (code)`
- `service_category_pkey` · `CREATE UNIQUE INDEX service_category_pkey ON public.service_category USING btree (id)`


### `service_result_media`

Tham chiếu tệp kết quả của chỉ định.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `ordered_service_id` | `bigint` | Không | — |
| `object_key` | `character varying(500)` | Không | — |
| `name` | `character varying(255)` | Không | — |
| `type` | `character varying(10)` | Không | — |
| `size_bytes` | `bigint` | Có | — |
| `created_at` | `timestamp with time zone` | Không | `now()` |

**Ràng buộc**

- `fk_service_result_media_ordered_service_id` · `FOREIGN KEY (ordered_service_id) REFERENCES ordered_service(id)`
- `service_result_media_object_key_key` · `UNIQUE (object_key)`
- `service_result_media_pkey` · `PRIMARY KEY (id)`
- `service_result_media_type_check` · `CHECK (((type)::text = ANY ((ARRAY['JPEG'::character varying, 'PNG'::character varying, 'MP4'::character varying, 'PDF'::character varying])::text[])))`

**Index**

- `idx_service_result_media_ordered_service_id` · `CREATE INDEX idx_service_result_media_ordered_service_id ON public.service_result_media USING btree (ordered_service_id)`
- `service_result_media_object_key_key` · `CREATE UNIQUE INDEX service_result_media_object_key_key ON public.service_result_media USING btree (object_key)`
- `service_result_media_pkey` · `CREATE UNIQUE INDEX service_result_media_pkey ON public.service_result_media USING btree (id)`


### `specialty`

Danh mục chuyên khoa chung.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `code` | `character varying(20)` | Không | — |
| `name` | `character varying(255)` | Không | — |
| `description` | `text` | Có | — |

**Ràng buộc**

- `specialty_code_key` · `UNIQUE (code)`
- `specialty_pkey` · `PRIMARY KEY (id)`

**Index**

- `specialty_code_key` · `CREATE UNIQUE INDEX specialty_code_key ON public.specialty USING btree (code)`
- `specialty_pkey` · `CREATE UNIQUE INDEX specialty_pkey ON public.specialty USING btree (id)`


### `staff`

Thông tin nhân viên, cơ sở, trình độ và tài khoản liên kết.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `hospital_id` | `bigint` | Không | — |
| `account_id` | `bigint` | Không | — |
| `rank_id` | `bigint` | Có | — |
| `staff_code` | `character varying(20)` | Không | — |
| `status` | `character varying(20)` | Không | `'ACTIVE'::character varying` |
| `deactivated_on` | `date` | Có | — |
| `created_at` | `timestamp with time zone` | Không | `now()` |
| `updated_at` | `timestamp with time zone` | Có | — |
| `specialty_id` | `bigint` | Có | — |

**Ràng buộc**

- `fk_staff_account_id` · `FOREIGN KEY (account_id) REFERENCES account(id)`
- `fk_staff_hospital_id` · `FOREIGN KEY (hospital_id) REFERENCES hospital(id)`
- `fk_staff_rank_id` · `FOREIGN KEY (rank_id) REFERENCES rank(id)`
- `fk_staff_specialty_id` · `FOREIGN KEY (specialty_id) REFERENCES specialty(id)`
- `staff_hospital_id_staff_code_key` · `UNIQUE (hospital_id, staff_code)`
- `staff_pkey` · `PRIMARY KEY (id)`
- `staff_status_check` · `CHECK (((status)::text = ANY ((ARRAY['ACTIVE'::character varying, 'LOCKED'::character varying, 'DEACTIVATED'::character varying])::text[])))`
- `uk_staff_id_hospital` · `UNIQUE (id, hospital_id)`
- `uq_staff_account_id` · `UNIQUE (account_id)`

**Index**

- `idx_staff_account_id` · `CREATE INDEX idx_staff_account_id ON public.staff USING btree (account_id)`
- `idx_staff_hospital_id` · `CREATE INDEX idx_staff_hospital_id ON public.staff USING btree (hospital_id)`
- `idx_staff_rank_id` · `CREATE INDEX idx_staff_rank_id ON public.staff USING btree (rank_id)`
- `ix_staff_hospital_specialty` · `CREATE INDEX ix_staff_hospital_specialty ON public.staff USING btree (hospital_id, specialty_id)`
- `staff_hospital_id_staff_code_key` · `CREATE UNIQUE INDEX staff_hospital_id_staff_code_key ON public.staff USING btree (hospital_id, staff_code)`
- `staff_pkey` · `CREATE UNIQUE INDEX staff_pkey ON public.staff USING btree (id)`
- `uk_staff_id_hospital` · `CREATE UNIQUE INDEX uk_staff_id_hospital ON public.staff USING btree (id, hospital_id)`
- `uq_staff_account_id` · `CREATE UNIQUE INDEX uq_staff_account_id ON public.staff USING btree (account_id)`


### `staff_operation_log`

Dấu vết thao tác của nhân viên.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `hospital_id` | `bigint` | Không | — |
| `account_id` | `bigint` | Không | — |
| `action` | `character varying(60)` | Không | — |
| `entity_id` | `bigint` | Không | — |
| `reason` | `character varying(1000)` | Không | — |
| `created_at` | `timestamp with time zone` | Không | `now()` |

**Ràng buộc**

- `staff_operation_log_account_id_fkey` · `FOREIGN KEY (account_id) REFERENCES account(id)`
- `staff_operation_log_hospital_id_fkey` · `FOREIGN KEY (hospital_id) REFERENCES hospital(id)`
- `staff_operation_log_pkey` · `PRIMARY KEY (id)`

**Index**

- `ix_staff_operation_log_tenant` · `CREATE INDEX ix_staff_operation_log_tenant ON public.staff_operation_log USING btree (hospital_id, created_at DESC)`
- `staff_operation_log_pkey` · `CREATE UNIQUE INDEX staff_operation_log_pkey ON public.staff_operation_log USING btree (id)`


### `storage_cleanup_job`

Công việc xử lý đối tượng lưu trữ cần dọn.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `object_key` | `character varying(1000)` | Không | — |
| `attempts` | `integer` | Không | `0` |
| `next_attempt_at` | `timestamp with time zone` | Không | `now()` |
| `created_at` | `timestamp with time zone` | Không | `now()` |

**Ràng buộc**

- `storage_cleanup_job_object_key_key` · `UNIQUE (object_key)`
- `storage_cleanup_job_pkey` · `PRIMARY KEY (id)`

**Index**

- `ix_storage_cleanup_due` · `CREATE INDEX ix_storage_cleanup_due ON public.storage_cleanup_job USING btree (next_attempt_at, id)`
- `storage_cleanup_job_object_key_key` · `CREATE UNIQUE INDEX storage_cleanup_job_object_key_key ON public.storage_cleanup_job USING btree (object_key)`
- `storage_cleanup_job_pkey` · `CREATE UNIQUE INDEX storage_cleanup_job_pkey ON public.storage_cleanup_job USING btree (id)`


### `system_log`

Sự kiện hệ thống và dấu vết đọc hồ sơ.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `event_type` | `character varying(40)` | Không | — |
| `logged_date` | `timestamp with time zone` | Không | `now()` |
| `encounter_id` | `bigint` | Có | — |
| `account_id` | `bigint` | Không | — |
| `detail` | `jsonb` | Có | — |

**Ràng buộc**

- `system_log_event_type_check` · `CHECK (((event_type)::text = ANY ((ARRAY['RECORD_ACCESSED'::character varying, 'RECORD_ACCESS_DENIED'::character varying, 'ENCOUNTER_VIEWED'::character varying, 'CLS_RESULT_VIEWED'::character varying, 'NOTABLE_RECORD_ACCESSED'::character varying, 'PATIENT_CALLED'::character varying, 'PATIENT_MARKED_ABSENT'::character varying, 'PATIENT_RETURNED_AFTER_CLS'::character varying])::text[])))`
- `system_log_pkey` · `PRIMARY KEY (id)`

**Index**

- `idx_system_log_account_id_logged_date` · `CREATE INDEX idx_system_log_account_id_logged_date ON public.system_log USING btree (account_id, logged_date)`
- `idx_system_log_encounter_id_logged_date` · `CREATE INDEX idx_system_log_encounter_id_logged_date ON public.system_log USING btree (encounter_id, logged_date)`
- `idx_system_log_event_type_logged_date` · `CREATE INDEX idx_system_log_event_type_logged_date ON public.system_log USING btree (event_type, logged_date)`
- `system_log_pkey` · `CREATE UNIQUE INDEX system_log_pkey ON public.system_log USING btree (id)`
- `ux_system_log_treatment_history_view` · `CREATE UNIQUE INDEX ux_system_log_treatment_history_view ON public.system_log USING btree (account_id, encounter_id) WHERE (((event_type)::text = 'ENCOUNTER_VIEWED'::text) AND ((detail ->> 'resource'::text) = 'HISTORY_VIEW'::text))`


### `time_slot`

Khung giờ thuộc ca, quota và bộ đếm giữ chỗ.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `work_schedule_id` | `bigint` | Không | — |
| `start_time` | `time without time zone` | Không | — |
| `end_time` | `time without time zone` | Không | — |
| `max_patients` | `integer` | Không | — |
| `is_closed` | `boolean` | Không | `false` |
| `version` | `integer` | Không | `0` |
| `online_quota` | `integer` | Không | — |
| `online_booked` | `integer` | Không | `0` |
| `offline_booked` | `integer` | Không | `0` |
| `last_queue_number` | `integer` | Không | `0` |

**Ràng buộc**

- `ck_slot_offline_booked` · `CHECK ((offline_booked >= 0))`
- `ck_slot_online_booked` · `CHECK (((online_booked >= 0) AND (online_booked <= online_quota)))`
- `ck_slot_online_quota` · `CHECK (((online_quota >= 0) AND (online_quota <= max_patients)))`
- `ck_slot_total_booked` · `CHECK (((online_booked + offline_booked) <= max_patients))`
- `fk_time_slot_work_schedule_id` · `FOREIGN KEY (work_schedule_id) REFERENCES work_schedule(id)`
- `time_slot_check` · `CHECK ((end_time > start_time))`
- `time_slot_last_queue_number_check` · `CHECK ((last_queue_number >= 0))`
- `time_slot_pkey` · `PRIMARY KEY (id)`
- `ux_slot_schedule_start` · `UNIQUE (work_schedule_id, start_time)`
- `ux_time_slot_schedule` · `UNIQUE (id, work_schedule_id)`

**Index**

- `idx_time_slot_work_schedule_id` · `CREATE INDEX idx_time_slot_work_schedule_id ON public.time_slot USING btree (work_schedule_id)`
- `time_slot_pkey` · `CREATE UNIQUE INDEX time_slot_pkey ON public.time_slot USING btree (id)`
- `ux_slot_schedule_start` · `CREATE UNIQUE INDEX ux_slot_schedule_start ON public.time_slot USING btree (work_schedule_id, start_time)`
- `ux_time_slot_schedule` · `CREATE UNIQUE INDEX ux_time_slot_schedule ON public.time_slot USING btree (id, work_schedule_id)`


### `transaction`

Lần giao dịch theo phương thức thanh toán.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `invoice_id` | `bigint` | Không | — |
| `method` | `character varying(10)` | Không | — |
| `provider` | `character varying(10)` | Có | — |
| `amount` | `numeric(12,0)` | Không | — |
| `transaction_ref` | `character varying(50)` | Không | — |
| `provider_transaction_id` | `character varying(100)` | Có | — |
| `status` | `character varying(10)` | Không | `'PENDING'::character varying` |
| `paid_date` | `timestamp with time zone` | Có | — |
| `created_at` | `timestamp with time zone` | Không | `now()` |
| `gateway_created_at` | `timestamp with time zone` | Có | — |
| `expires_at` | `timestamp with time zone` | Có | — |
| `payment_url` | `text` | Có | — |
| `last_queried_at` | `timestamp with time zone` | Có | — |

**Ràng buộc**

- `fk_transaction_invoice_id` · `FOREIGN KEY (invoice_id) REFERENCES invoice(id)`
- `transaction_amount_check` · `CHECK ((amount > (0)::numeric))`
- `transaction_check` · `CHECK ((((method)::text = 'CASH'::text) = (provider IS NULL)))`
- `transaction_check1` · `CHECK ((((status)::text <> 'SUCCESS'::text) OR (paid_date IS NOT NULL)))`
- `transaction_method_check` · `CHECK (((method)::text = ANY ((ARRAY['CASH'::character varying, 'VNPAY'::character varying, 'MOMO'::character varying])::text[])))`
- `transaction_pkey` · `PRIMARY KEY (id)`
- `transaction_provider_check` · `CHECK (((provider)::text = ANY ((ARRAY['VNPAY'::character varying, 'MOMO'::character varying])::text[])))`
- `transaction_status_check` · `CHECK (((status)::text = ANY ((ARRAY['PENDING'::character varying, 'SUCCESS'::character varying, 'FAILED'::character varying])::text[])))`
- `transaction_transaction_ref_key` · `UNIQUE (transaction_ref)`
- `uk_transaction_id_invoice` · `UNIQUE (id, invoice_id)`

**Index**

- `idx_transaction_invoice_id` · `CREATE INDEX idx_transaction_invoice_id ON public.transaction USING btree (invoice_id)`
- `transaction_pkey` · `CREATE UNIQUE INDEX transaction_pkey ON public.transaction USING btree (id)`
- `transaction_transaction_ref_key` · `CREATE UNIQUE INDEX transaction_transaction_ref_key ON public.transaction USING btree (transaction_ref)`
- `uk_transaction_id_invoice` · `CREATE UNIQUE INDEX uk_transaction_id_invoice ON public.transaction USING btree (id, invoice_id)`
- `uq_transaction_provider_provider_transaction_id_partial` · `CREATE UNIQUE INDEX uq_transaction_provider_provider_transaction_id_partial ON public.transaction USING btree (provider, provider_transaction_id) WHERE (provider_transaction_id IS NOT NULL)`


### `work_schedule`

Phân công bác sĩ theo phòng, ngày, buổi và trạng thái ca.


| Trường | Kiểu PostgreSQL | Cho phép NULL | Mặc định / identity |
| --- | --- | --- | --- |
| `id` | `bigint` | Không | IDENTITY ALWAYS |
| `staff_id` | `bigint` | Không | — |
| `room_id` | `bigint` | Không | — |
| `work_date` | `date` | Không | — |
| `session` | `character varying(10)` | Không | — |
| `start_time` | `time without time zone` | Không | — |
| `end_time` | `time without time zone` | Không | — |
| `status` | `character varying(10)` | Không | `'DRAFT'::character varying` |
| `cancel_reason` | `character varying(300)` | Có | — |
| `created_at` | `timestamp with time zone` | Không | `now()` |
| `updated_at` | `timestamp with time zone` | Có | — |
| `accepting_new_patients` | `boolean` | Không | `true` |

**Ràng buộc**

- `fk_work_schedule_room_id` · `FOREIGN KEY (room_id) REFERENCES room(id)`
- `fk_work_schedule_staff_id` · `FOREIGN KEY (staff_id) REFERENCES staff(id)`
- `work_schedule_check` · `CHECK ((end_time > start_time))`
- `work_schedule_check1` · `CHECK ((((status)::text <> 'CANCELLED'::text) OR (cancel_reason IS NOT NULL)))`
- `work_schedule_pkey` · `PRIMARY KEY (id)`
- `work_schedule_session_check` · `CHECK (((session)::text = ANY ((ARRAY['MORNING'::character varying, 'AFTERNOON'::character varying])::text[])))`
- `work_schedule_status_check` · `CHECK (((status)::text = ANY ((ARRAY['DRAFT'::character varying, 'ACTIVE'::character varying, 'CANCELLED'::character varying])::text[])))`

**Index**

- `idx_work_schedule_room_id` · `CREATE INDEX idx_work_schedule_room_id ON public.work_schedule USING btree (room_id)`
- `idx_work_schedule_staff_id` · `CREATE INDEX idx_work_schedule_staff_id ON public.work_schedule USING btree (staff_id)`
- `idx_work_schedule_work_date_session` · `CREATE INDEX idx_work_schedule_work_date_session ON public.work_schedule USING btree (work_date, session)`
- `ux_ws_room` · `CREATE UNIQUE INDEX ux_ws_room ON public.work_schedule USING btree (room_id, work_date, session) WHERE ((status)::text <> 'CANCELLED'::text)`
- `ux_ws_staff` · `CREATE UNIQUE INDEX ux_ws_staff ON public.work_schedule USING btree (staff_id, work_date, session) WHERE ((status)::text <> 'CANCELLED'::text)`
- `work_schedule_pkey` · `CREATE UNIQUE INDEX work_schedule_pkey ON public.work_schedule USING btree (id)`

## Dấu vết migration


| Thứ tự | File SQL |
| --- | --- |
| 1 | `backend/src/main/resources/db/migration/V1__init_schema.sql` |
| 2 | `backend/src/main/resources/db/migration/V2__seed_roles.sql` |
| 3 | `backend/src/main/resources/db/migration/V3__rename_role_cls_technician.sql` |
| 4 | `backend/src/main/resources/db/migration/V4__appointment_code_sequence.sql` |
| 5 | `backend/src/main/resources/db/migration/V5__enforce_single_hospital_per_staff_account.sql` |
| 6 | `backend/src/main/resources/db/migration/V6__encounter_code_sequence.sql` |
| 7 | `backend/src/main/resources/db/migration/V7__invoice_code_sequence.sql` |
| 8 | `backend/src/main/resources/db/migration/V8__remove_private_hospital_level.sql` |
| 9 | `backend/src/main/resources/db/migration/V9__seed_doctor_rank_catalog.sql` |
| 10 | `backend/src/main/resources/db/migration/V10__seed_icd10_tt06_catalog.sql` |
| 11 | `backend/src/main/resources/db/migration/V11__seed_vietnam_healthcare_reference_catalogs.sql` |
| 12 | `backend/src/main/resources/db/migration/V12__seed_vietnam_essential_medicines.sql` |
| 13 | `backend/src/main/resources/db/migration/V13__add_patient_notifications.sql` |
| 14 | `backend/src/main/resources/db/migration/V14__support_system_notifications.sql` |
| 15 | `backend/src/main/resources/db/migration/V15__schedule_bhyt_foundation.sql` |
| 16 | `backend/src/main/resources/db/migration/V16__doctor_queue_workflow.sql` |
| 17 | `backend/src/main/resources/db/migration/V17__encounter_cls_return_queue.sql` |
| 18 | `backend/src/main/resources/db/migration/V18__defer_bhyt_appointment_price.sql` |
| 19 | `backend/src/main/resources/db/migration/V19__appointment_queue_number.sql` |
| 20 | `backend/src/main/resources/db/migration/V20__remove_department.sql` |
| 21 | `backend/src/main/resources/db/migration/V21__appointment_pending_specialty.sql` |
| 22 | `backend/src/main/resources/db/migration/V22__simplify_doctor_rank_catalog.sql` |
| 23 | `backend/src/main/resources/db/migration/V23__schedule_queue_numbers.sql` |
| 24 | `backend/src/main/resources/db/migration/V24__allow_pending_appointment_without_work_schedule.sql` |
| 25 | `backend/src/main/resources/db/migration/V25__appointment_confirmation_email.sql` |
| 26 | `backend/src/main/resources/db/migration/V26__record_access_revocations.sql` |
| 27 | `backend/src/main/resources/db/migration/V27__seed_shared_workspace.sql` |
| 28 | `backend/src/main/resources/db/migration/V28__fair_session_queue.sql` |
| 29 | `backend/src/main/resources/db/migration/V29__room_occupancy_and_pending_slot_holds.sql` |
| 30 | `backend/src/main/resources/db/migration/V30__cls_notification_rounds.sql` |
| 31 | `backend/src/main/resources/db/migration/V31__schedule_intake_control.sql` |
| 32 | `backend/src/main/resources/db/migration/V32__staff_operations_audit.sql` |
| 33 | `backend/src/main/resources/db/migration/V33__emergency_record_access.sql` |
| 34 | `backend/src/main/resources/db/migration/V34__remove_unused_specialties.sql` |
| 35 | `backend/src/main/resources/db/migration/V35__seed_missing_specialties.sql` |
| 36 | `backend/src/main/resources/db/migration/V36__seed_test_scope_02_specialty_exam_rooms.sql` |
| 37 | `backend/src/main/resources/db/migration/V37__seed_test_scope_02_specialty_doctors.sql` |
| 38 | `backend/src/main/resources/db/migration/V38__seed_test_scope_02_receptionists.sql` |
| 39 | `backend/src/main/resources/db/migration/V39__storage_cleanup_jobs.sql` |
| 40 | `backend/src/main/resources/db/migration/V40__room_service.sql` |
| 41 | `backend/src/main/resources/db/migration/V41__hospital_imported_articles.sql` |
| 42 | `backend/src/main/resources/db/migration/V42__service_room_type.sql` |
| 43 | `backend/src/main/resources/db/migration/V43__assign_cls_rooms_and_waiting_results.sql` |
| 44 | `backend/src/main/resources/db/migration/V44__room_primary_technician.sql` |
| 45 | `backend/src/main/resources/db/migration/V45__assign_distinct_cls_technicians.sql` |
| 46 | `backend/src/main/resources/db/migration/V46__prepayment_by_care_stage.sql` |
| 47 | `backend/src/main/resources/db/migration/V47__online_consultation_prepayment.sql` |
| 48 | `backend/src/main/resources/db/migration/V48__consultation_adjustments_and_gateway_tracking.sql` |
| 49 | `backend/src/main/resources/db/migration/V49__refund_reconciliation_and_integrity.sql` |
| 50 | `backend/src/main/resources/db/migration/V50__bhyt_eighty_percent_care_discount.sql` |
| 51 | `backend/src/main/resources/db/migration/V51__cls_order_notifications.sql` |
| 52 | `backend/src/main/resources/db/migration/V52__remove_hospital_medicine_form.sql` |
| 53 | `backend/src/main/resources/db/migration/V53__patient_health_history_notes.sql` |
| 54 | `backend/src/main/resources/db/migration/V54__cls_patient_queue_and_pdf_results.sql` |
| 55 | `backend/src/main/resources/db/migration/V55__group_clinical_record_views.sql` |
| 56 | `backend/src/main/resources/db/migration/V56__service_pending_specialty.sql` |
