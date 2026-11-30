# 03. Đặc tả use case MedConnect

Mỗi mục ghi tác nhân, tiền điều kiện, luồng chính, hậu điều kiện, ngoại lệ và điểm vào. Đường dẫn API BE bỏ tiền tố `/api/v1`. Chức năng có điểm vào dạng API được ghi riêng khi chưa xác định được màn hình tương ứng.

## Cổng công khai, tài khoản và bệnh nhân

### UC01 · Tra cứu cơ sở, bác sĩ và dịch vụ

- **Tác nhân** · Khách.
- **Tiền điều kiện** · Có dữ liệu công khai.
- **Luồng chính** · Mở danh mục, nhập từ khóa hoặc chọn bộ lọc, mở chi tiết.
- **Hậu điều kiện** · Hiện hồ sơ công khai và lối sang đặt khám.
- **Luồng thay thế hoặc ngoại lệ** · Không có kết quả hoặc cơ sở không hoạt động.
- **Điểm vào** · `/hospitals`, `/doctors/[id]`, `/search`.

### UC02 · Xem bài viết và hướng dẫn sức khỏe

- **Tác nhân** · Khách.
- **Tiền điều kiện** · Có bài đã công bố.
- **Luồng chính** · Mở tin tức, chuyển trang, chọn bài hoặc hướng dẫn.
- **Hậu điều kiện** · Hiện nội dung đã công bố.
- **Luồng thay thế hoặc ngoại lệ** · Bài gỡ đăng hoặc mã không tồn tại.
- **Điểm vào** · `/news`, `/tin-tuc`, `/guides/[slug]`.

### UC03 · Hỏi trợ lý AI

- **Tác nhân** · Khách.
- **Tiền điều kiện** · Dịch vụ AI khả dụng.
- **Luồng chính** · Nhập câu hỏi rồi gửi, đọc phản hồi.
- **Hậu điều kiện** · Hiện câu trả lời từ dịch vụ AI.
- **Luồng thay thế hoặc ngoại lệ** · Cấu hình thiếu, yêu cầu không hợp lệ hoặc dịch vụ bận.
- **Điểm vào** · `/chatbot`.

### UC04 · Đăng ký và xác minh tài khoản

- **Tác nhân** · Khách.
- **Tiền điều kiện** · Có dữ liệu đăng ký hợp lệ.
- **Luồng chính** · Nhập thông tin, nhận OTP, nhập mã, gửi lại nếu cần.
- **Hậu điều kiện** · Tài khoản đủ điều kiện đăng nhập.
- **Luồng thay thế hoặc ngoại lệ** · Định danh xung đột, mã sai hoặc hết hạn.
- **Điểm vào** · `/patient/register`.

### UC05 · Đăng nhập và quản lý phiên

- **Tác nhân** · Người dùng.
- **Tiền điều kiện** · Tài khoản hoạt động.
- **Luồng chính** · Đăng nhập, nhận thông tin phiên, vào không gian theo vai trò, làm mới phiên hoặc đăng xuất.
- **Hậu điều kiện** · Phiên hợp lệ hoặc phiên được kết thúc.
- **Luồng thay thế hoặc ngoại lệ** · Sai thông tin, tài khoản chưa xác minh hoặc phiên hết hạn.
- **Điểm vào** · `/patient/login`, `/auth/me`.

### UC06 · Khôi phục và đổi mật khẩu

- **Tác nhân** · Người dùng.
- **Tiền điều kiện** · Có phương thức xác minh hoặc phiên đang đăng nhập.
- **Luồng chính** · Yêu cầu mã đặt lại qua email hoặc số điện thoại, xác minh và đổi mật khẩu, hoặc đổi trong tài khoản.
- **Hậu điều kiện** · Mật khẩu mới được ghi nhận.
- **Luồng thay thế hoặc ngoại lệ** · OTP sai, hết hạn hoặc mật khẩu cũ sai.
- **Điểm vào** · `/patient/forgot-password`, `/auth/change-password`.

### UC07 · Quản lý hồ sơ cá nhân và người thân

- **Tác nhân** · Bệnh nhân / người đặt hộ.
- **Tiền điều kiện** · Phiên bệnh nhân hợp lệ.
- **Luồng chính** · Xem và cập nhật hồ sơ, thêm người thân mới hoặc liên kết hồ sơ sẵn có, gỡ liên kết khi cần.
- **Hậu điều kiện** · Cập nhật thông tin hoặc quan hệ account_patient.
- **Luồng thay thế hoặc ngoại lệ** · Hồ sơ ngoài phạm vi, dữ liệu xung đột hoặc liên kết trùng.
- **Điểm vào** · `/patient/profile`, `/patient/family`.

### UC08 · Quản lý dị ứng và tiền sử

- **Tác nhân** · Bệnh nhân / người đặt hộ.
- **Tiền điều kiện** · Có quyền đối với hồ sơ đã chọn.
- **Luồng chính** · Xem, thêm, sửa hoặc xóa dị ứng và tình trạng bệnh, ghi chú khi cần.
- **Hậu điều kiện** · Thông tin và nguồn khai báo được lưu.
- **Luồng thay thế hoặc ngoại lệ** · Thiếu trường hoặc hồ sơ không thuộc quyền.
- **Điểm vào** · `/patient/family/[patientId]/health`.

### UC09 · Quản lý quyền đọc bệnh sử

- **Tác nhân** · Bệnh nhân / người đặt hộ.
- **Tiền điều kiện** · Hồ sơ và lượt khám thuộc phạm vi.
- **Luồng chính** · Mở nhật ký và danh sách lượt cấp quyền, thay đổi quyền ở lượt đủ điều kiện.
- **Hậu điều kiện** · Quyền đọc bệnh sử được cập nhật và nhật ký vẫn truy xuất được.
- **Luồng thay thế hoặc ngoại lệ** · Ca không còn điều kiện thay đổi hoặc không có quyền.
- **Điểm vào** · `/patient/history-access`.

### UC10 · Đặt khám dịch vụ online

- **Tác nhân** · Bệnh nhân / người đặt hộ.
- **Tiền điều kiện** · Hồ sơ, cơ sở, chuyên khoa và khung hợp lệ.
- **Luồng chính** · Chọn người khám, chuyên khoa, bác sĩ theo lựa chọn, giờ và lý do, xác nhận.
- **Hậu điều kiện** · Lịch online và thông tin tiếp nhận được tạo.
- **Luồng thay thế hoặc ngoại lệ** · Hết hạn đặt, hết chỗ hoặc trùng ca.
- **Điểm vào** · `/booking`.

### UC11 · Đặt khám BHYT online

- **Tác nhân** · Bệnh nhân / người đặt hộ.
- **Tiền điều kiện** · Hồ sơ và phương án BHYT hợp lệ.
- **Luồng chính** · Chọn cơ sở, khung và chuyên khoa nếu biết, xác nhận.
- **Hậu điều kiện** · Lịch BOOKED hoặc PENDING_SPECIALTY với thông tin giữ chỗ.
- **Luồng thay thế hoặc ngoại lệ** · Khung không còn đủ điều kiện hoặc hồ sơ không hợp lệ.
- **Điểm vào** · `/booking`.

### UC12 · Theo dõi, xem chi tiết và hủy lịch

- **Tác nhân** · Bệnh nhân / người đặt hộ.
- **Tiền điều kiện** · Có lịch của hồ sơ được phép.
- **Luồng chính** · Đổi hồ sơ, mở danh sách hoặc chi tiết, hủy lịch đủ điều kiện.
- **Hậu điều kiện** · Hiện trạng thái theo tiến độ và lịch hủy được ghi nhận.
- **Luồng thay thế hoặc ngoại lệ** · Lịch đã tiếp nhận, quá hạn hủy hoặc ngoài phạm vi.
- **Điểm vào** · `/patient/appointments`.

### UC13 · Thanh toán phí khám hoặc CLS online

- **Tác nhân** · Bệnh nhân / người đặt hộ, VNPAY.
- **Tiền điều kiện** · Phiếu đủ điều kiện và phương thức đã cấu hình.
- **Luồng chính** · Chọn phiếu, tạo giao dịch, thanh toán trên VNPAY, kiểm tra kết quả khi trở về.
- **Hậu điều kiện** · Giao dịch hợp lệ được đối soát và cập nhật phiếu.
- **Luồng thay thế hoặc ngoại lệ** · Chữ ký hoặc số tiền sai, giao dịch trùng, lỗi hoặc quá hạn.
- **Điểm vào** · `/patient/payments`, `/patient/payments/vnpay/return`.

### UC14 · Xem lịch sử thanh toán

- **Tác nhân** · Bệnh nhân / người đặt hộ.
- **Tiền điều kiện** · Có hồ sơ được phép.
- **Luồng chính** · Lọc danh sách, mở phiếu và giao dịch.
- **Hậu điều kiện** · Hiện khoản phí, trạng thái và lịch sử.
- **Luồng thay thế hoặc ngoại lệ** · Không tìm thấy hoặc thiếu quyền.
- **Điểm vào** · `/patient/payments`.

### UC15 · Xem và đánh dấu thông báo

- **Tác nhân** · Bệnh nhân / người đặt hộ.
- **Tiền điều kiện** · Có tài khoản và thông báo trong phạm vi.
- **Luồng chính** · Mở chuông hoặc danh sách, đọc một mục hay tất cả, mở đích liên quan.
- **Hậu điều kiện** · Trạng thái đã đọc và điều hướng được cập nhật.
- **Luồng thay thế hoặc ngoại lệ** · Đích hết hiệu lực hoặc cần chọn lại hồ sơ.
- **Điểm vào** · `/patient/notifications`.

### UC16 · Xem kết quả, chỉ định CLS và đơn thuốc

- **Tác nhân** · Bệnh nhân / người đặt hộ.
- **Tiền điều kiện** · Có quyền hồ sơ, dữ liệu đã công bố ở mức áp dụng.
- **Luồng chính** · Mở lịch sử khám, chọn ca, mở phiếu CLS hoặc đơn thuốc, xem tệp đính kèm.
- **Hậu điều kiện** · Hiện kết quả và URL ký có thời hạn nếu tệp tồn tại.
- **Luồng thay thế hoặc ngoại lệ** · Chưa công bố, tệp thiếu hoặc hồ sơ không khớp.
- **Điểm vào** · `/patient/results`.

## Lễ tân, bác sĩ và lãnh đạo

### UC17 · Tra cứu, tạo hồ sơ và hỗ trợ tài khoản

- **Tác nhân** · Lễ tân.
- **Tiền điều kiện** · Lễ tân thuộc cơ sở.
- **Luồng chính** · Tìm theo họ tên, mã hoặc định danh, đối chiếu hồ sơ, tạo mới hay tạo hộ tài khoản khi cần.
- **Hậu điều kiện** · Hồ sơ dùng được để đăng ký hoặc tra cứu.
- **Luồng thay thế hoặc ngoại lệ** · Định danh sai, đã tồn tại hoặc thiếu quyền.
- **Điểm vào** · `/reception?tab=registration`, `/clinic/reception/patients/create-account`.

### UC18 · Đăng ký khám tại quầy

- **Tác nhân** · Lễ tân.
- **Tiền điều kiện** · Đã chọn bệnh nhân, cơ sở mở tiếp nhận.
- **Luồng chính** · Chọn hình thức, chuyên khoa, ngày và khung, nhập lý do, đăng ký.
- **Hậu điều kiện** · Lịch OFFLINE, toast và quay về tra cứu.
- **Luồng thay thế hoặc ngoại lệ** · Khung đã kết thúc, hết chỗ, đóng tiếp nhận hoặc trùng ca.
- **Điểm vào** · `/reception?tab=registration`.

### UC19 · Tra cứu lịch và check-in

- **Tác nhân** · Lễ tân.
- **Tiền điều kiện** · Có lịch hợp lệ tại cơ sở.
- **Luồng chính** · Tìm mã hoặc QR, đối chiếu bệnh nhân, tiếp nhận và xem thông tin phí.
- **Hậu điều kiện** · Lượt khám xuất hiện trong hàng chờ với trạng thái tương ứng.
- **Luồng thay thế hoặc ngoại lệ** · Sai ngày, sai cơ sở, lịch chưa phân khoa hoặc trạng thái không hợp lệ.
- **Điểm vào** · `/reception?tab=checkin`, `/reception/appointments`.

### UC20 · Phân chuyên khoa cho lịch BHYT đang chờ

- **Tác nhân** · Lễ tân.
- **Tiền điều kiện** · Lịch PENDING_SPECIALTY tại cơ sở.
- **Luồng chính** · Mở chi tiết, chọn chuyên khoa và khung phù hợp, xác nhận.
- **Hậu điều kiện** · Cập nhật lịch, phòng, bác sĩ và chỗ giữ.
- **Luồng thay thế hoặc ngoại lệ** · Khung không đủ điều kiện hoặc lịch đã được xử lý.
- **Điểm vào** · `/reception?tab=pending-specialty`.

### UC21 · Chuyển lịch online đặt sai chuyên khoa

- **Tác nhân** · Lễ tân.
- **Tiền điều kiện** · Lịch còn điều kiện đổi và có chỗ offline.
- **Luồng chính** · Xem phí dự kiến, chọn chuyên khoa và khung mới, nhập lý do, xác nhận.
- **Hậu điều kiện** · Đổi sang OFFLINE, cấp số mới, tiếp nhận và đối soát phí.
- **Luồng thay thế hoặc ngoại lệ** · Hết chỗ, đã đổi, đã khám hoặc phí thay đổi trước xác nhận.
- **Điểm vào** · `/reception?tab=checkin`.

### UC22 · Tra cứu và thu viện phí tiền mặt

- **Tác nhân** · Lễ tân.
- **Tiền điều kiện** · Phiếu thuộc cơ sở và còn phải thu.
- **Luồng chính** · Mở phiếu, kiểm tra thành tiền, xác nhận thu.
- **Hậu điều kiện** · Giao dịch và hóa đơn được cập nhật.
- **Luồng thay thế hoặc ngoại lệ** · Phiếu đã trả, đã hủy hoặc giá trị không còn phù hợp.
- **Điểm vào** · `/reception/payments`.

### UC23 · Xử lý hoàn tiền và lịch quá hạn

- **Tác nhân** · Lễ tân.
- **Tiền điều kiện** · Khoản hoàn hoặc lịch đủ điều kiện.
- **Luồng chính** · Tra cứu dữ liệu, đối chiếu trạng thái rồi xác nhận hoàn tiền hoặc xử lý lịch quá hạn.
- **Hậu điều kiện** · Ghi nhận xử lý hoặc giải phóng chỗ theo trạng thái.
- **Luồng thay thế hoặc ngoại lệ** · Khoản đã hoàn hoặc lịch không còn trạng thái cho phép.
- **Điểm vào** · `/reception/payments`, `/clinic/reception/appointments/overdue`.

### UC24 · Xem lịch làm việc và điều tiết tiếp nhận

- **Tác nhân** · Bác sĩ.
- **Tiền điều kiện** · Bác sĩ được phân công.
- **Luồng chính** · Xem ca, tải khối lượng công việc, mở phòng hoặc đổi trạng thái nhận mới theo quyền.
- **Hậu điều kiện** · Hiện lịch, thông tin tải và trạng thái nhận mới.
- **Luồng thay thế hoặc ngoại lệ** · Ca không còn phù hợp hoặc bị khóa.
- **Điểm vào** · `/doctor/work-schedules`, `/doctor/queue`.

### UC25 · Theo dõi hàng chờ, gọi và xử lý vắng mặt

- **Tác nhân** · Bác sĩ, Bệnh nhân / người đặt hộ, Khách.
- **Tiền điều kiện** · Có ca và quyền tương ứng.
- **Luồng chính** · Bác sĩ gọi, gọi lại, tiếp nhận hoặc đánh vắng. Bệnh nhân xem hàng chờ cá nhân. Khách xem bảng gọi số công cộng.
- **Hậu điều kiện** · Tiến độ và lượt gọi được cập nhật.
- **Luồng thay thế hoặc ngoại lệ** · Ca đóng, chưa đủ điều kiện phí/check-in, có lượt đang chiếm phòng hoặc sai thứ tự.
- **Điểm vào** · `/doctor/queue`, `/queue`, `/patient/appointments`.

### UC26 · Đọc hồ sơ và cập nhật tiền sử khi khám

- **Tác nhân** · Bác sĩ.
- **Tiền điều kiện** · Có lượt đang khám và quyền đọc phù hợp.
- **Luồng chính** · Mở hồ sơ, xem bệnh sử, dị ứng và tình trạng bệnh, bổ sung hoặc xác minh.
- **Hậu điều kiện** · Dữ liệu được cập nhật và sự kiện đọc được ghi nhận.
- **Luồng thay thế hoặc ngoại lệ** · Bệnh sử đã bị thu hồi hoặc lượt đã đóng.
- **Điểm vào** · `/doctor/encounters/[encounterId]`.

### UC27 · Ghi nhận lâm sàng và quản lý chẩn đoán

- **Tác nhân** · Bác sĩ.
- **Tiền điều kiện** · Lượt đang khám được giao.
- **Luồng chính** · Nhập ghi nhận, tìm ICD-10, chọn chẩn đoán chính, lưu.
- **Hậu điều kiện** · Thông tin khám và chẩn đoán được lưu.
- **Luồng thay thế hoặc ngoại lệ** · Mã sai, dữ liệu rỗng không hợp lệ hoặc hết quyền sửa.
- **Điểm vào** · `/doctor/encounters/[encounterId]`.

### UC28 · Tạo, xem và hủy chỉ định CLS

- **Tác nhân** · Bác sĩ.
- **Tiền điều kiện** · Lượt mở, dịch vụ và loại phòng hợp lệ.
- **Luồng chính** · Tìm dịch vụ, thêm theo đợt, theo dõi trạng thái, hủy mục đủ điều kiện.
- **Hậu điều kiện** · Chỉ định và phí theo đợt được ghi nhận.
- **Luồng thay thế hoặc ngoại lệ** · Dịch vụ không hoạt động, phòng không khả dụng hoặc mục đã thực hiện.
- **Điểm vào** · `/doctor/encounters/[encounterId]`.

### UC29 · Xem kết quả CLS và tiếp tục chẩn đoán

- **Tác nhân** · Bác sĩ.
- **Tiền điều kiện** · Có kết quả được phép đọc, ca đủ điều kiện quay lại.
- **Luồng chính** · Xem trạng thái và phiếu từ bệnh án, chọn lượt quay lại và mở lại hồ sơ.
- **Hậu điều kiện** · Cùng encounter được tiếp tục xử lý.
- **Luồng thay thế hoặc ngoại lệ** · CLS còn mục dang dở, bác sĩ hoặc phòng đang bận.
- **Điểm vào** · `/doctor/queue`, `/doctor/encounters/[encounterId]`.

### UC30 · Kê thuốc, lưu kết luận và hoàn tất

- **Tác nhân** · Bác sĩ.
- **Tiền điều kiện** · Có chẩn đoán chính, đủ điều kiện phí và CLS.
- **Luồng chính** · Tra kho, chỉnh hoặc xóa mục nháp, nhập kết luận, đánh đáng chú ý nếu cần, xác nhận.
- **Hậu điều kiện** · Lưu đơn cuối cùng, cập nhật tồn và hoàn tất lượt trong một giao dịch.
- **Luồng thay thế hoặc ngoại lệ** · Thiếu thuốc, phí chưa đủ hoặc chưa thể đóng ca.
- **Điểm vào** · `/doctor/encounters/[encounterId]`.

### UC31 · Cấp và sử dụng quyền truy cập khẩn cấp

- **Tác nhân** · Lễ tân, Bác sĩ.
- **Tiền điều kiện** · Cùng cơ sở và đủ quyền cho thao tác.
- **Luồng chính** · Lễ tân cấp hoặc thu hồi theo nghiệp vụ. Bác sĩ chọn quyền còn hiệu lực và đọc hồ sơ.
- **Hậu điều kiện** · Quyền và truy cập được ghi nhật ký.
- **Luồng thay thế hoặc ngoại lệ** · Sai phạm vi hoặc quyền hết hạn hay bị thu hồi.
- **Điểm vào** · `/doctor/emergency`, `/clinic/emergency`.

### UC36 · Xem ca khám đáng chú ý

- **Tác nhân** · Lãnh đạo.
- **Tiền điều kiện** · Lãnh đạo thuộc cơ sở.
- **Luồng chính** · Lọc danh sách, mở chi tiết ca đã đánh dấu.
- **Hậu điều kiện** · Hiện hồ sơ và lý do đánh dấu trong phạm vi cơ sở.
- **Luồng thay thế hoặc ngoại lệ** · Ca chưa đánh dấu hoặc thuộc cơ sở khác.
- **Điểm vào** · `/leader/notable-encounters`.

## Kỹ thuật viên cận lâm sàng

### UC32 · Xem hàng chờ CLS theo phòng phụ trách

- **Tác nhân** · KTV CLS.
- **Tiền điều kiện** · KTV được phân công phòng, dịch vụ đã thanh toán và phân phòng.
- **Luồng chính** · Mở danh sách, chọn bộ lọc hoặc tìm bệnh nhân, xem trạng thái.
- **Hậu điều kiện** · Hiện lượt theo encounter và phòng được phép.
- **Luồng thay thế hoặc ngoại lệ** · Tài khoản chưa được phân công hoặc không đủ quyền.
- **Điểm vào** · `/technician/queue`.

### UC33 · Gọi, đánh vắng, xác nhận quay lại và tiếp nhận CLS

- **Tác nhân** · KTV CLS.
- **Tiền điều kiện** · Có lượt đủ điều kiện tại phòng.
- **Luồng chính** · Gọi lượt đầu, gọi lại khi cần, đánh vắng hoặc tiếp nhận, xác nhận khi người bệnh quay lại.
- **Hậu điều kiện** · Trạng thái và vị trí hàng chờ thay đổi, mở trang thực hiện khi tiếp nhận.
- **Luồng thay thế hoặc ngoại lệ** · Phòng đang có lượt hoặc lựa chọn đã đổi.
- **Điểm vào** · `/technician/queue`.

### UC34 · Thực hiện và lưu tệp kết quả CLS

- **Tác nhân** · KTV CLS.
- **Tiền điều kiện** · Đã tiếp nhận hoặc chỉ định chờ kết quả theo điều kiện.
- **Luồng chính** · Chọn dịch vụ, ghi mô tả, tải, thay hoặc xóa tệp, lưu kết quả.
- **Hậu điều kiện** · Nội dung và metadata được lưu, tệp cũ được dọn theo nghiệp vụ.
- **Luồng thay thế hoặc ngoại lệ** · Sai phòng, sai định dạng, quá kích thước hoặc lỗi lưu trữ.
- **Điểm vào** · `/technician/patients/[encounterId]`.

### UC35 · Công bố kết quả CLS

- **Tác nhân** · KTV CLS.
- **Tiền điều kiện** · Dịch vụ ở trạng thái cho phép hoàn tất.
- **Luồng chính** · Xác nhận hoàn tất một chỉ định.
- **Hậu điều kiện** · Kết quả được công bố, dữ liệu hàng chờ cập nhật và thông báo liên quan được tạo.
- **Luồng thay thế hoặc ngoại lệ** · Thiếu dữ liệu bắt buộc hoặc quá trình đã hoàn tất.
- **Điểm vào** · `/technician/patients/[encounterId]`.

## Quản trị cơ sở

### UC37 · Xem tổng quan và cập nhật cơ sở

- **Tác nhân** · Quản trị cơ sở.
- **Tiền điều kiện** · Quản trị thuộc cơ sở.
- **Luồng chính** · Xem thống kê, cập nhật thông tin, giờ tiếp nhận và logo theo quyền.
- **Hậu điều kiện** · Thông tin và thống kê cơ sở cập nhật.
- **Luồng thay thế hoặc ngoại lệ** · Giờ làm việc hoặc tệp logo sai định dạng.
- **Điểm vào** · `/admin/facility`.

### UC38 · Quản lý chuyên khoa, phòng và liên kết dịch vụ

- **Tác nhân** · Quản trị cơ sở.
- **Tiền điều kiện** · Quản trị đúng cơ sở.
- **Luồng chính** · Chọn chuyên khoa, cấu hình phòng, đổi trạng thái, gắn dịch vụ khi có màn hoặc qua API.
- **Hậu điều kiện** · Cấu hình được cập nhật theo ràng buộc.
- **Luồng thay thế hoặc ngoại lệ** · Lịch đã nhận hoặc chỗ giữ xung đột, cấu hình sai loại.
- **Điểm vào** · `/admin/facility`, `/admin/room-services`.

### UC39 · Lập, nhập và công bố lịch tuần

- **Tác nhân** · Quản trị cơ sở.
- **Tiền điều kiện** · Có nhân sự, phòng và chuyên khoa phù hợp.
- **Luồng chính** · Lập nháp hoặc xem trước tệp nhập, sửa phân công và khung, công bố.
- **Hậu điều kiện** · Lịch và khung sẵn sàng cho nghiệp vụ đặt khám theo trạng thái.
- **Luồng thay thế hoặc ngoại lệ** · Trùng lịch, ca bị khóa hoặc đã phát sinh lịch hẹn liên quan.
- **Điểm vào** · `/admin/facility/work-schedules`.

### UC40 · Quản lý nhân sự cơ sở

- **Tác nhân** · Quản trị cơ sở.
- **Tiền điều kiện** · Có quyền quản trị nhân sự.
- **Luồng chính** · Tìm, tạo, cập nhật hồ sơ, vai trò và trạng thái nhân viên.
- **Hậu điều kiện** · Nhân sự được cấu hình đúng cơ sở.
- **Luồng thay thế hoặc ngoại lệ** · Tài khoản trùng hoặc thao tác xung đột lịch đã nhận.
- **Điểm vào** · `/admin/facility`, `/admin/staff`.

### UC41 · Cấu hình giá khám theo trình độ

- **Tác nhân** · Quản trị cơ sở.
- **Tiền điều kiện** · Có trình độ hợp lệ.
- **Luồng chính** · Tra cứu trình độ và nhập giá áp dụng tại cơ sở.
- **Hậu điều kiện** · Giá được sử dụng cho lịch phù hợp.
- **Luồng thay thế hoặc ngoại lệ** · Giá sai hoặc dữ liệu đã thay đổi.
- **Điểm vào** · `/admin/facility`, `/admin/rank-prices`.

### UC42 · Quản lý dịch vụ, nhóm áp dụng và giá CLS

- **Tác nhân** · Quản trị cơ sở.
- **Tiền điều kiện** · Nhóm dịch vụ và phòng thực hiện phù hợp.
- **Luồng chính** · Tìm, sửa, đổi trạng thái, xem trước tệp nhập hoặc xuất danh sách dịch vụ.
- **Hậu điều kiện** · Danh mục và giá CLS của cơ sở cập nhật.
- **Luồng thay thế hoặc ngoại lệ** · Mã trùng, phòng hoặc giá sai.
- **Điểm vào** · `/admin/facility`, `/admin/medical-services`.

### UC43 · Quản lý chỉ số xét nghiệm

- **Tác nhân** · Quản trị cơ sở.
- **Tiền điều kiện** · Có dịch vụ xét nghiệm thuộc cơ sở.
- **Luồng chính** · Mở dịch vụ, chỉnh tên chỉ số, đơn vị và thông tin tham chiếu.
- **Hậu điều kiện** · Danh mục chỉ số cập nhật.
- **Luồng thay thế hoặc ngoại lệ** · Mã trùng hoặc khoảng tham chiếu không hợp lệ.
- **Điểm vào** · `/admin/facility`, `/admin/lab-parameters`.

### UC44 · Quản lý thuốc và tồn kho tại cơ sở

- **Tác nhân** · Quản trị cơ sở.
- **Tiền điều kiện** · Thuốc thuộc danh mục, quản trị đúng cơ sở.
- **Luồng chính** · Tìm thuốc, lên kho hoặc điều chỉnh tồn kèm lý do.
- **Hậu điều kiện** · Tồn mới và nhật ký điều chỉnh được ghi nhận.
- **Luồng thay thế hoặc ngoại lệ** · Phiên bản tồn đã đổi hoặc thuốc không hợp lệ.
- **Điểm vào** · `/admin/facility`, `/admin/hospital-medicines`.

### UC45 · Soạn, nhập URL và xuất bản bài viết cơ sở

- **Tác nhân** · Quản trị cơ sở.
- **Tiền điều kiện** · Quản trị đúng cơ sở.
- **Luồng chính** · Tạo bài thủ công hoặc nhập từng URL, chỉnh nháp, duyệt đăng hoặc gỡ/xóa theo điều kiện.
- **Hậu điều kiện** · Bài cập nhật ở phạm vi cơ sở, tin công khai chỉ hiện bản đã đăng.
- **Luồng thay thế hoặc ngoại lệ** · URL không hợp lệ, trùng nguồn hoặc thiếu nội dung.
- **Điểm vào** · `/admin/facility`, `/admin/articles`.

## Quản trị hệ thống và tích hợp

### UC46 · Xem tổng quan hệ thống

- **Tác nhân** · Quản trị hệ thống.
- **Tiền điều kiện** · Có vai trò quản trị hệ thống.
- **Luồng chính** · Mở bảng tổng quan, theo dõi các nhóm dữ liệu và đi vào danh mục.
- **Hậu điều kiện** · Hiện số liệu có thể truy cập.
- **Luồng thay thế hoặc ngoại lệ** · API tổng quan hoặc nguồn dữ liệu lỗi.
- **Điểm vào** · `/admin/system`.

### UC47 · Quản lý cơ sở và quản trị viên cơ sở

- **Tác nhân** · Quản trị hệ thống.
- **Tiền điều kiện** · Có vai trò quản trị hệ thống.
- **Luồng chính** · Tìm, tạo/cập nhật cơ sở, xử lý trạng thái và cấp quản trị cơ sở theo quyền.
- **Hậu điều kiện** · Cơ sở và phân quyền quản trị được cập nhật.
- **Luồng thay thế hoặc ngoại lệ** · Dữ liệu trùng hoặc cơ sở không đủ điều kiện.
- **Điểm vào** · `/admin/system`, `/system/hospitals`.

### UC48 · Quản lý danh mục chuyên khoa và ICD-10

- **Tác nhân** · Quản trị hệ thống.
- **Tiền điều kiện** · Có vai trò quản trị hệ thống.
- **Luồng chính** · Tìm, tạo hoặc cập nhật mục theo mã.
- **Hậu điều kiện** · Danh mục dùng chung được cập nhật.
- **Luồng thay thế hoặc ngoại lệ** · Mã trùng hoặc thiếu dữ liệu.
- **Điểm vào** · `/admin/system`.

### UC49 · Quản lý hoạt chất và danh mục thuốc

- **Tác nhân** · Quản trị hệ thống.
- **Tiền điều kiện** · Có vai trò quản trị hệ thống.
- **Luồng chính** · Tìm, thêm/sửa hoạt chất và thuốc, cấu hình hàm lượng và thành phần.
- **Hậu điều kiện** · Danh mục dùng chung cập nhật.
- **Luồng thay thế hoặc ngoại lệ** · Mã trùng hoặc thành phần không hợp lệ.
- **Điểm vào** · `/admin/system`.

### UC50 · Quản lý nhóm dịch vụ và trình độ bác sĩ

- **Tác nhân** · Quản trị hệ thống.
- **Tiền điều kiện** · Có vai trò quản trị hệ thống.
- **Luồng chính** · Thay đổi cây nhóm và trình độ, cập nhật hoặc xóa theo luật.
- **Hậu điều kiện** · Danh mục được cập nhật để cơ sở sử dụng.
- **Luồng thay thế hoặc ngoại lệ** · Có liên kết đang sử dụng hoặc cấu hình sai.
- **Điểm vào** · `/admin/system`.

### UC51 · Quản lý bài viết sức khỏe hệ thống

- **Tác nhân** · Quản trị hệ thống.
- **Tiền điều kiện** · Có vai trò quản trị hệ thống.
- **Luồng chính** · Tạo/sửa bài, tải ảnh bìa theo API và đổi trạng thái xuất bản.
- **Hậu điều kiện** · Tin công khai phản ánh trạng thái bài.
- **Luồng thay thế hoặc ngoại lệ** · Thiếu dữ liệu hoặc tệp ảnh sai.
- **Điểm vào** · `/admin/system`, `/system/articles`.

### UC52 · Tra cứu và xuất nhật ký hoạt động

- **Tác nhân** · Quản trị hệ thống.
- **Tiền điều kiện** · Có vai trò quản trị hệ thống.
- **Luồng chính** · Chọn bộ lọc nhật ký và xuất danh sách khi cần.
- **Hậu điều kiện** · Kết quả có thời gian, tác nhân và sự kiện được phép.
- **Luồng thay thế hoặc ngoại lệ** · Bộ lọc không hợp lệ hoặc lỗi xuất.
- **Điểm vào** · `/admin/system`, `/system/system-logs/export`.

### UC53 · Gửi thông báo qua API quản trị

- **Tác nhân** · Quản trị hệ thống.
- **Tiền điều kiện** · Có vai trò quản trị hệ thống.
- **Luồng chính** · Gửi yêu cầu với đối tượng và nội dung hợp lệ.
- **Hậu điều kiện** · Thông báo được ghi và chuyển theo kênh ứng dụng.
- **Luồng thay thế hoặc ngoại lệ** · Đối tượng hoặc payload không hợp lệ.
- **Điểm vào** · `/system/notifications/send`.

### UC54 · Đối soát, cập nhật hàng chờ và theo dõi vòng đời

- **Tác nhân** · Tác vụ tự động BE, VNPAY.
- **Tiền điều kiện** · Dữ liệu và cấu hình tác vụ phù hợp.
- **Luồng chính** · Nhận IPN, chạy job xử lý phiếu/lịch, phát SSE hoặc thông báo sau cập nhật.
- **Hậu điều kiện** · Trạng thái nhất quán và màn hình có thể tải lại.
- **Luồng thay thế hoặc ngoại lệ** · Lỗi tạm thời được đối soát hoặc thử lại theo từng cơ chế.
- **Điểm vào** · Webhooks, job BE, SSE, WebSocket.

### UC55 · Xem và xử lý lịch hẹn quá ngày

- **Tác nhân** · Bệnh nhân / người đặt hộ, Lễ tân.
- **Tiền điều kiện** · Có lịch đến hạn theo đồng hồ nghiệp vụ.
- **Luồng chính** · Kiểm tra trạng thái và mở danh sách lịch quá hạn ở phạm vi phù hợp.
- **Hậu điều kiện** · Lịch thể hiện vắng mặt hoặc đã được xử lý theo điều kiện.
- **Luồng thay thế hoặc ngoại lệ** · Lịch đã tiếp nhận hoặc đã đóng trước đó.
- **Điểm vào** · `/patient/appointments`, `/clinic/reception/appointments/overdue`.

