# 04. Kịch bản nghiệp vụ MedConnect

Các kịch bản dùng dữ liệu giả định để mô tả cách thực hiện và tiêu chí chấp nhận. Mã UC liên kết với [đặc tả use case](03-dac-ta-use-case.md).

## SC01 · Đặt khám online sát giờ

- **Use case** · UC10, UC11.
- **Dữ liệu và tiền điều kiện** · Giờ nghiệp vụ là 07:00, còn chỗ ở khung 08:00 và 10:00.
- **Thao tác** · Chọn khung 08:00 đúng 07:00, sau đó thử điều kiện hiển thị khi đã qua mốc. Chọn khung 10:00 cùng ngày.
- **Kết quả mong đợi** · 08:00 còn đủ điều kiện đúng mốc 60 phút. Sau mốc, FE loại khung đó và BE kiểm tra lại khi gửi. Khung 10:00 vẫn hợp lệ nếu đáp ứng hạn mức.

## SC02 · Đăng ký tại quầy trong khung đang diễn ra

- **Use case** · UC17, UC18.
- **Dữ liệu và tiền điều kiện** · 07:15, khung 07:00–07:30 mở và còn ba chỗ.
- **Thao tác** · Lễ tân chọn người khám, chọn hình thức và chuyên khoa. Kiểm tra ngày mặc định, focus khung, nhập lý do rồi bấm Đăng ký khám.
- **Kết quả mong đợi** · Khung hiện tại được chọn, đăng ký một lịch OFFLINE, quay về tra cứu và hiện toast có tên bệnh nhân. Khi hết chỗ, nút khung bị khóa. Đúng 07:30, khung cũ hết hạn.

## SC03 · BHYT chưa rõ chuyên khoa

- **Use case** · UC11, UC20.
- **Dữ liệu và tiền điều kiện** · Có khung BHYT và ca đang nhận.
- **Thao tác** · Bệnh nhân chọn phương án chưa rõ chuyên khoa. Lễ tân mở lịch đang chờ, chọn chuyên khoa và khung cho phép.
- **Kết quả mong đợi** · Lịch chờ phân khoa chuyển sang lịch đã xác nhận với phòng và bác sĩ. Nếu chỗ khả dụng đổi trước lúc xác nhận, BE kiểm tra lại và trả lỗi.

## SC04 · Thanh toán online trước khi tới cơ sở

- **Use case** · UC13, UC19, UC25.
- **Dữ liệu và tiền điều kiện** · Có lịch đã xác nhận và phiếu phí khám chưa thanh toán.
- **Thao tác** · Thanh toán bằng VNPAY, đối soát IPN rồi check-in tại quầy. Thử đổi thứ tự bằng cách quay về FE trước khi IPN đến.
- **Kết quả mong đợi** · Khi phí đã được xác nhận, lễ tân check-in và lượt có thể vào hàng chờ theo điều kiện gọi. Nếu FE quay về sớm, trạng thái vẫn theo dữ liệu đối soát. IPN lặp giữ kết quả cũ.

## SC05 · Đổi chuyên khoa khi đã thu tiền

- **Use case** · UC21, UC23.
- **Dữ liệu và tiền điều kiện** · Lịch online đủ điều kiện đổi, có khung offline mới.
- **Thao tác** · Lễ tân xem chênh lệch, xác nhận đổi và đối chiếu phiếu phát sinh. Thực hiện riêng ba trường hợp giá mới cao, bằng và thấp.
- **Kết quả mong đợi** · Lịch chuyển OFFLINE và cấp số theo phòng mới. Chênh lệch tăng tạo khoản thu thêm, bằng giá không phát sinh chênh lệch, giảm giá có khoản dư cần xử lý hoàn.

## SC06 · Bệnh nhân lỡ lượt bác sĩ

- **Use case** · UC19, UC25.
- **Dữ liệu và tiền điều kiện** · Ca đang mở, có bệnh nhân được gọi nhưng chưa có mặt.
- **Thao tác** · Bác sĩ xử lý lượt vắng, tiếp tục khám người đủ điều kiện. Lễ tân tiếp nhận lại khi bệnh nhân xuất hiện. Quan sát thứ tự và số lượt đã bắt đầu.
- **Kết quả mong đợi** · Lượt đã gọi đang xử lý giữ vị trí. Lượt lỡ lượt quay lại theo bộ đếm chờ của ca và hạn chế chen liên tiếp, theo thứ tự BE trả về.

## SC07 · Chỉ định CLS nhiều loại trong cùng đợt

- **Use case** · UC22, UC28, UC32.
- **Dữ liệu và tiền điều kiện** · Bác sĩ đang khám, phòng LAB và X-quang đủ điều kiện.
- **Thao tác** · Tạo đợt có hai dịch vụ X-quang và một xét nghiệm. Xem phiếu phí rồi thanh toán.
- **Kết quả mong đợi** · Khi phiếu còn chưa thanh toán, chỉ định chưa vào hàng chờ thực hiện. Sau thanh toán, dịch vụ được phân phòng theo loại. Hàng chờ nhóm theo lượt và phòng, một lượt có thể có nhiều dịch vụ trong cùng phòng.

## SC08 · Vắng mặt tại CLS và quay lại

- **Use case** · UC32, UC33.
- **Dữ liệu và tiền điều kiện** · A đang thực hiện, B và C đang chờ, X đã vắng.
- **Thao tác** · KTV xác nhận X quay lại, hoàn tất A rồi quan sát người tiếp theo.
- **Kết quả mong đợi** · Khi hàng chờ có đủ hai người trước X và chưa có thay đổi khác, thứ tự là A → B → C → X. Nếu chỉ có một người chờ, X đứng sau người đó.

## SC09 · Tệp kết quả lớn hoặc tải nhầm

- **Use case** · UC34, UC35.
- **Dữ liệu và tiền điều kiện** · KTV có quyền với chỉ định và chỉ định cho phép sửa.
- **Thao tác** · Tải ảnh hợp lệ hoặc PDF, thử tệp vượt giới hạn, thay một tệp, lưu và hoàn tất.
- **Kết quả mong đợi** · Ảnh tối đa 10 MB, PDF tối đa 20 MB theo kiểm tra ứng dụng. Tệp quá lớn hiện toast. Khi thay thành công, metadata dùng tệp mới và tệp cũ được đưa vào quy trình dọn.

## SC10 · Bác sĩ nhả phòng và tiếp tục sau CLS

- **Use case** · UC28, UC29.
- **Dữ liệu và tiền điều kiện** · Ca A đang khám, B đủ điều kiện chờ.
- **Thao tác** · Chỉ định CLS cho A, gọi B khi phòng trống. Sau khi A đủ kết quả, mở mục quay lại.
- **Kết quả mong đợi** · Bác sĩ có thể khám B trong lúc A chờ CLS. A quay lại cùng encounter khi điều kiện cho phép. Nếu bác sĩ đang chiếm phòng cho B, thao tác tiếp tục bị chặn.

## SC11 · Hai đơn thuốc tranh số lượng tồn

- **Use case** · UC30, UC44.
- **Dữ liệu và tiền điều kiện** · Cùng thuốc còn 10 đơn vị, hai lượt kê lần lượt 7 và 6.
- **Thao tác** · Thử đóng hai ca đồng thời. Kiểm tra tồn và kết quả của từng lượt. Gửi lại yêu cầu đã đóng.
- **Kết quả mong đợi** · Chỉ một yêu cầu đủ tồn thành công, yêu cầu còn lại báo thiếu tồn và ca vẫn mở. Tồn không âm, yêu cầu lặp lại không tiêu hao thêm.

## SC12 · Thu hồi quyền đọc bệnh sử

- **Use case** · UC09, UC26, UC52.
- **Dữ liệu và tiền điều kiện** · Bác sĩ có lượt đang khám và đã mở bệnh sử.
- **Thao tác** · Mở lại nhiều tab trong cùng lượt, thu hồi quyền đọc bệnh sử, thử mở bệnh án cũ.
- **Kết quả mong đợi** · Lịch sử gộp một lần xem theo tài khoản và encounter điều trị. Yêu cầu bị từ chối vẫn được ghi sự kiện riêng theo nghiệp vụ.

## SC13 · Mở phiếu CLS từ thông báo

- **Use case** · UC15, UC16.
- **Dữ liệu và tiền điều kiện** · Chỉ định đã công bố, tài khoản có quyền với hồ sơ.
- **Thao tác** · Mở thông báo, xem PDF/ảnh và thử phóng to, thu nhỏ, vừa khung.
- **Kết quả mong đợi** · Đích mở đúng phiếu trong phạm vi được phép. Zoom tác động đến bản xem trước tệp. Tệp không tồn tại hiển thị trạng thái tương ứng.

## SC14 · Lịch tuần có chỗ đã giữ

- **Use case** · UC38, UC39, UC40.
- **Dữ liệu và tiền điều kiện** · Có ca đã phát sinh lịch hẹn hoặc chỗ giữ.
- **Thao tác** · Mở tuần, kiểm tra khóa rồi thử đổi phòng, bác sĩ hoặc dữ liệu ảnh hưởng đến chỗ giữ.
- **Kết quả mong đợi** · Các thay đổi xung đột bị chặn tại BE. Có thể xem trạng thái khóa để biết ca nào bị ràng buộc.

## SC15 · Bài viết cơ sở nhập URL và công bố

- **Use case** · UC02, UC45.
- **Dữ liệu và tiền điều kiện** · Quản trị cơ sở có quyền và có URL hợp lệ.
- **Thao tác** · Nhập URL một bài, chỉnh nội dung, kiểm tra trang tin, rồi xác nhận công bố.
- **Kết quả mong đợi** · Bản nháp chưa công bố, sau khi đăng thì trang tin có thể hiển thị theo phân trang. URL trùng hoặc không hợp lệ trả lỗi.

## SC16 · Lãnh đạo xem ca đáng chú ý

- **Use case** · UC30, UC36.
- **Dữ liệu và tiền điều kiện** · Có ca được bác sĩ hoàn tất và đánh dấu đáng chú ý.
- **Thao tác** · Đăng nhập lãnh đạo đúng cơ sở, lọc và mở chi tiết. Thử phạm vi khác.
- **Kết quả mong đợi** · Ca xuất hiện tại cơ sở được cấp quyền, dữ liệu cơ sở khác bị từ chối.

## SC17 · Lịch đã qua ngày nhưng chưa đến

- **Use case** · UC12, UC55.
- **Dữ liệu và tiền điều kiện** · Lịch ngày trước chưa tiếp nhận, thời gian nghiệp vụ đã sang ngày mới.
- **Thao tác** · Mở danh sách lịch bệnh nhân sau khi xử lý trạng thái. Đối chiếu danh sách quá hạn của quầy.
- **Kết quả mong đợi** · Trạng thái hiển thị vắng mặt theo nghiệp vụ và thời điểm xử lý. Lịch đã check-in đi theo tiến độ encounter tương ứng.
