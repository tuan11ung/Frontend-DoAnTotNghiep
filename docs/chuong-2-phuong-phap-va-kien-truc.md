# CHƯƠNG 2. PHƯƠNG PHÁP TIẾP CẬN VÀ GIẢI QUYẾT VẤN ĐỀ

> Tài liệu hướng dẫn viết kèm đoạn mẫu cho hệ thống MedConnect. Khi đưa vào báo cáo chính thức, bỏ các phần “Nội dung nên viết”, “Minh họa nên bổ sung” và các ghi chú biên tập, sau đó điều chỉnh đoạn mẫu theo thực tế thực hiện.
>
> Căn cứ: cấu hình frontend hiện tại; tài liệu trong `docs/thiet-ke-he-thong`; phạm vi nghiệp vụ trong sơ đồ Use Case đã cung cấp. Next.js, React, TypeScript và Tailwind CSS được xác nhận từ cấu hình frontend. PostgreSQL, Redis và MinIO được mô tả trong tài liệu thiết kế hiện có, chưa được kiểm chứng trực tiếp với mã nguồn backend ở lần soạn này. Quy trình phát triển, framework backend và môi trường triển khai thực tế cần tác giả xác nhận; không dùng ví dụ như bằng chứng đã triển khai.

## 2.1. Phương pháp tiếp cận

Mục này trình bày cách tổ chức quá trình thực hiện và cách chuyển bài toán nghiệp vụ thành giải pháp phần mềm. Phần quy trình giải thích “thực hiện theo cách nào”; phần phương án giải quyết giải thích “giải quyết vấn đề bằng giải pháp nào”.

### 2.1.1. Quy trình phát triển phần mềm

**Nội dung nên viết**

- Quy trình thực tế đã áp dụng: tuần tự, lặp và tăng trưởng, hoặc phương pháp khác.
- Lý do lựa chọn gắn với thời gian đồ án, quy mô nhóm và mức độ thay đổi yêu cầu.
- Các hoạt động: khảo sát, phân tích yêu cầu, thiết kế, lập trình, kiểm thử và hoàn thiện.
- Cách chia các đợt thực hiện theo nhóm chức năng; cách tiếp nhận phản hồi và điều chỉnh.
- Sản phẩm đầu ra của từng giai đoạn: danh sách yêu cầu, UC, thiết kế dữ liệu, phần mềm và kết quả kiểm thử.

Không gọi quy trình là Scrum chỉ vì chia công việc theo tuần. Nếu không thực hiện các vai trò và hoạt động tương ứng, mô tả là phát triển lặp và tăng trưởng sẽ sát thực tế hơn.

**Ví dụ nội dung — áp dụng nếu nhóm thực sự làm theo hướng lặp và tăng trưởng**

Đề tài áp dụng quy trình phát triển phần mềm theo hướng lặp và tăng trưởng. Các chức năng được chia thành từng nhóm nghiệp vụ, phát triển qua các đợt và tích hợp dần thành hệ thống hoàn chỉnh. Cách tiếp cận này phù hợp với phạm vi hệ thống có nhiều nhóm người dùng và các nghiệp vụ liên quan đến nhau, đồng thời cho phép điều chỉnh yêu cầu sau khi kiểm tra kết quả của từng đợt.

Trước hết, nhóm khảo sát quy trình đặt lịch, tiếp đón, khám bệnh, thực hiện dịch vụ và thanh toán. Trên cơ sở đó, nhóm xác định các tác nhân, mục tiêu sử dụng và giới hạn của đề tài. Kết quả được thể hiện bằng danh sách yêu cầu chức năng, yêu cầu phi chức năng và sơ đồ Use Case.

Tiếp theo, nhóm xây dựng kiến trúc tổng thể, thiết kế cơ sở dữ liệu và xác định giao diện trao đổi dữ liệu giữa frontend với backend. Các chức năng nền tảng như xác thực, quản lý thông tin bệnh viện và hồ sơ bệnh nhân được ưu tiên để tạo cơ sở cho những nghiệp vụ tiếp theo. Các nhóm chức năng đặt lịch, tiếp đón, khám bệnh, kết quả dịch vụ và thanh toán được bổ sung theo quan hệ phụ thuộc nghiệp vụ.

Trong mỗi đợt phát triển, nhóm thực hiện phân tích chi tiết, lập trình, kiểm thử và rà soát kết quả. Việc kiểm thử tập trung vào cả luồng thành công và các tình huống ngoại lệ như lịch khám không còn khả dụng, người dùng không đủ quyền truy cập hồ sơ hoặc giao dịch thanh toán chưa được xác nhận. Các vấn đề phát hiện được ghi nhận để sửa chữa và kiểm tra lại trước khi tích hợp với các chức năng liên quan.

**Minh họa nên bổ sung**

Một hình thể hiện chu trình: Phân tích → Thiết kế → Xây dựng → Kiểm thử → Đánh giá, có vòng phản hồi quay lại bước phân tích. Nếu có nhật ký tiến độ thực tế, bổ sung bảng các đợt phát triển và sản phẩm đầu ra.

### 2.1.2. Phương án giải quyết bài toán

**Nội dung nên viết**

- Các vấn đề cần giải quyết: thông tin phân tán, thiếu liên kết giữa các bước khám, khó theo dõi lịch hẹn và kết quả.
- Phạm vi giải pháp: ứng dụng web phục vụ nhiều bệnh viện, nhiều vai trò.
- Cách tổ chức dữ liệu bệnh nhân, cơ sở khám và ca khám.
- Cách hỗ trợ liên thông hồ sơ đi kèm kiểm soát truy cập và nhật ký.
- Giới hạn giải pháp: phạm vi kết nối, dữ liệu thử nghiệm, phương thức thanh toán hỗ trợ.

**Ví dụ nội dung**

Đề tài xây dựng hệ thống web hỗ trợ quản lý thăm khám và khai thác hồ sơ bệnh án giữa các bệnh viện tham gia hệ thống. Giải pháp hướng đến liên kết các bước từ đặt lịch, tiếp nhận bệnh nhân, khám bệnh, thực hiện dịch vụ đến thanh toán và tra cứu kết quả, qua đó hạn chế việc nhập lại thông tin và hỗ trợ theo dõi quá trình khám trên cùng một hệ thống.

Đối với bệnh nhân, hệ thống cung cấp các chức năng quản lý hồ sơ cá nhân và gia đình, đặt lịch khám, theo dõi lịch hẹn, tra cứu kết quả khám và thông tin viện phí. Đối với bệnh viện, hệ thống cung cấp các không gian làm việc phù hợp cho lễ tân, bác sĩ, kỹ thuật viên, quản trị viên và lãnh đạo. Mỗi vai trò được cung cấp các chức năng tương ứng với nhiệm vụ được giao.

Dữ liệu nghiệp vụ được tổ chức gắn với bệnh viện, bệnh nhân và từng ca khám. Thông tin lịch hẹn là cơ sở cho hoạt động tiếp đón; dữ liệu ca khám liên kết với ghi nhận thăm khám, chỉ định dịch vụ, kết quả và đơn thuốc. Các khoản phí và giao dịch thanh toán được liên kết với nghiệp vụ tương ứng để hỗ trợ tra cứu và đối chiếu.

Đối với nhu cầu liên thông hồ sơ, giải pháp cho phép khai thác dữ liệu trong phạm vi quyền truy cập được thiết kế cho từng vai trò và bối cảnh nghiệp vụ. Việc truy cập hồ sơ cần được kiểm soát tại backend và lưu dấu vết phục vụ tra cứu. Chia sẻ dữ liệu giữa các bệnh viện không đồng nghĩa với việc mọi nhân viên có thể xem toàn bộ hồ sơ của mọi bệnh nhân.

Trong phạm vi đồ án, cần phân biệt việc chia sẻ dữ liệu giữa các bệnh viện cùng tham gia ứng dụng với việc tích hợp các phần mềm bệnh viện độc lập. Nếu chưa triển khai các chuẩn trao đổi dữ liệu y tế và kết nối hệ thống bên ngoài, báo cáo chỉ mô tả phạm vi liên thông đã thực hiện, không khẳng định khả năng tích hợp với mọi hệ thống bệnh viện.

## 2.2. Kiến trúc hệ thống

### 2.2.1. Kiến trúc tổng thể

**Nội dung nên viết**

- Kiểu tổ chức tổng thể: ứng dụng web có frontend và backend trao đổi qua API.
- Trách nhiệm của lớp giao diện, lớp xử lý nghiệp vụ và lớp lưu trữ.
- Vị trí của lớp trung gian Next.js nếu các yêu cầu API thực tế đi qua lớp này.
- Các thành phần hỗ trợ như Redis, MinIO và dịch vụ bên ngoài.
- Lý do lựa chọn: phân chia trách nhiệm, tái sử dụng nghiệp vụ, quản lý truy cập tập trung.

Không gọi hệ thống là microservices chỉ vì frontend và backend chạy riêng. Các nhóm chức năng hoặc thư mục nghiệp vụ chưa đủ để chứng minh kiến trúc microservices.

**Ví dụ nội dung**

Hệ thống được tổ chức theo mô hình ứng dụng web, trong đó frontend đảm nhiệm giao diện tương tác và backend xử lý nghiệp vụ, kiểm soát truy cập và làm việc với dữ liệu. Về mặt logic, kiến trúc được chia thành ba lớp chính: lớp trình bày, lớp nghiệp vụ và lớp lưu trữ. Các lớp trao đổi thông qua giao diện được xác định nhằm hạn chế sự phụ thuộc giữa giao diện người dùng và cách xử lý dữ liệu.

Lớp trình bày được xây dựng bằng Next.js và React, cung cấp các màn hình cho bệnh nhân và các nhóm nhân viên. Frontend tiếp nhận thao tác, kiểm tra dữ liệu đầu vào ở mức giao diện, gửi yêu cầu và hiển thị kết quả. Đối với các đường dẫn API được triển khai qua phía máy chủ Next.js, thành phần này thực hiện vai trò trung gian chuyển tiếp yêu cầu đến backend. Các quy tắc nghiệp vụ và quyết định phân quyền vẫn cần được thực thi tại backend.

Lớp nghiệp vụ cung cấp API cho các chức năng xác thực, quản lý bệnh viện, hồ sơ bệnh nhân, lịch hẹn, ca khám, dịch vụ và thanh toán. Backend kiểm tra tính hợp lệ của yêu cầu, xác định quyền của người dùng và thực hiện các thao tác dữ liệu theo quy tắc nghiệp vụ. Đặc biệt, các yêu cầu truy cập hồ sơ phải được kiểm tra theo phạm vi bệnh viện và bối cảnh sử dụng tương ứng.

Theo tài liệu thiết kế dữ liệu hiện có, PostgreSQL được sử dụng để lưu trữ dữ liệu quan hệ; MinIO lưu trữ tệp; Redis hỗ trợ dữ liệu tạm như OTP. Hệ thống tích hợp dịch vụ email cho các nghiệp vụ cần gửi thư và cổng VNPay cho thanh toán trực tuyến. Các dịch vụ này được biểu diễn ngoài ranh giới ứng dụng trong sơ đồ kiến trúc.

**Sơ đồ tham khảo — kiểm tra lại các kết nối theo cấu hình thực tế**

```mermaid
flowchart LR
    U[Người dùng trên trình duyệt] --> FE[Frontend Next.js và React]
    FE --> API[Lớp API phía Next.js]
    API --> BE[Backend xử lý nghiệp vụ]
    BE --> DB[(PostgreSQL)]
    BE --> R[(Redis)]
    BE --> F[MinIO lưu trữ tệp]
    BE --> E[Dịch vụ email]
    BE --> P[Cổng thanh toán VNPay]
```

Sơ đồ trên minh họa đường đi của yêu cầu HTTP thông thường. Kênh cập nhật thời gian thực cần biểu diễn thêm theo đường kết nối WebSocket thực tế; không mặc định mọi kết nối đều đi qua cùng lớp trung gian.

### 2.2.2. Các thành phần và luồng hoạt động

**Nội dung nên viết**

- Trách nhiệm của từng thành phần hoặc nhóm nghiệp vụ.
- Một số luồng xuyên suốt tiêu biểu, thay vì kể lại mọi nút trên giao diện.
- Cách xác thực, kiểm tra quyền và cập nhật trạng thái.
- Cách xử lý kết quả từ dịch vụ bên ngoài.
- Liên hệ đến các sơ đồ tuần tự ở chương thiết kế chi tiết.

**Ví dụ bảng thành phần**

| Thành phần | Trách nhiệm chính |
|---|---|
| Giao diện bệnh nhân | Quản lý hồ sơ, đặt lịch, theo dõi ca khám, tra cứu kết quả và viện phí |
| Giao diện nhân viên | Hỗ trợ tiếp đón, khám bệnh, công bố kết quả và quản trị theo vai trò |
| Xác thực và kiểm soát truy cập | Xác định người dùng và kiểm tra quyền thực hiện nghiệp vụ |
| Quản lý lịch hẹn và tiếp đón | Xử lý lịch hẹn, đăng ký trực tiếp, check-in và thông tin hàng chờ |
| Quản lý ca khám và hồ sơ | Liên kết ghi nhận thăm khám, chỉ định, kết quả và đơn thuốc |
| Thanh toán | Quản lý thông tin phí và trạng thái giao dịch |
| Quản trị | Quản lý bệnh viện, danh mục, cấu hình và nhật ký theo phạm vi quyền |
| Hạ tầng dữ liệu | Lưu dữ liệu quan hệ, tệp đính kèm và dữ liệu tạm |

**Ví dụ nội dung**

Các thành phần của hệ thống phối hợp thông qua những luồng nghiệp vụ gắn với quá trình khám bệnh. Dưới đây là các luồng tiêu biểu cần mô tả và đối chiếu với trạng thái thực tế trong chương trình.

**Luồng đặt lịch và tiếp đón.** Bệnh nhân đăng nhập, chọn hồ sơ người khám và các thông tin đặt lịch. Frontend gửi yêu cầu đến backend để kiểm tra dữ liệu, quyền sử dụng hồ sơ và điều kiện đặt lịch. Khi yêu cầu hợp lệ, backend lưu lịch hẹn và trả về thông tin xác nhận. Khi bệnh nhân đến bệnh viện, lễ tân tra cứu lịch hẹn, kiểm tra thông tin và thực hiện check-in. Thông tin tiếp đón sau đó được sử dụng để cập nhật danh sách chờ theo quy tắc phân phòng của hệ thống.

**Luồng khám bệnh và trả kết quả.** Bác sĩ tiếp nhận bệnh nhân từ danh sách chờ và mở ca khám. Sau khi hệ thống kiểm tra quyền truy cập, bác sĩ có thể xem thông tin cần thiết, ghi nhận thăm khám và chỉ định dịch vụ khi phù hợp. Kỹ thuật viên xử lý các yêu cầu dịch vụ và công bố kết quả. Bác sĩ sử dụng kết quả để tiếp tục đánh giá, kê thuốc nếu cần và hoàn tất kết luận. Bệnh nhân tra cứu các thông tin được phép công bố qua giao diện cá nhân.

**Luồng thanh toán trực tuyến.** Người dùng chọn khoản phí cần thanh toán. Backend kiểm tra khoản phí và khởi tạo yêu cầu thanh toán với cổng VNPay. Người dùng được chuyển đến giao diện thanh toán để hoàn thành giao dịch. Khi nhận phản hồi, backend phải kiểm tra tính xác thực và đối chiếu thông tin giao dịch trước khi cập nhật trạng thái. Giao diện sau đó truy vấn và hiển thị kết quả do hệ thống xác nhận; không chỉ dựa vào thông báo chuyển hướng trên trình duyệt để kết luận đã thanh toán thành công.

**Luồng truy cập hồ sơ liên viện.** Người dùng gửi yêu cầu xem hồ sơ trong một bối cảnh nghiệp vụ cụ thể. Backend xác định danh tính, vai trò và điều kiện truy cập trước khi trả dữ liệu. Với những trường hợp chỉ được xem trong ca khám, quyền truy cập phải gắn với điều kiện của ca khám theo thiết kế. Nhật ký truy cập hỗ trợ tra cứu việc khai thác hồ sơ. Các điều kiện chi tiết cần trình bày ở đặc tả phân quyền và Use Case tương ứng.

## 2.3. Công nghệ sử dụng

Mục này giải thích công nghệ đóng vai trò gì và vì sao phù hợp với đề tài. Không cần liệt kê mọi thư viện trong dự án hoặc trình bày dài về lịch sử từng công nghệ. Nếu ghi phiên bản chính xác, đối chiếu tệp khóa phụ thuộc và môi trường chạy tại thời điểm chốt báo cáo.

### 2.3.1. Công nghệ phát triển giao diện

**Nội dung nên viết**

- Next.js: tổ chức ứng dụng, định tuyến và phần xử lý phía máy chủ liên quan đến frontend.
- React: xây dựng giao diện theo thành phần và quản lý tương tác.
- TypeScript: mô tả kiểu dữ liệu, đặc biệt là dữ liệu trao đổi qua API.
- Tailwind CSS: xây dựng và thống nhất kiểu trình bày.
- Các thư viện hỗ trợ có ý nghĩa nghiệp vụ, ví dụ tạo và đọc mã QR.

**Ví dụ nội dung**

Frontend của hệ thống được xây dựng bằng Next.js kết hợp với React. React hỗ trợ phân chia giao diện thành các thành phần tái sử dụng, phù hợp với hệ thống có nhiều màn hình và các mẫu tương tác lặp lại như bảng dữ liệu, bộ lọc, hộp thoại và biểu mẫu. Next.js cung cấp cơ sở tổ chức các trang và phần xử lý phía máy chủ của ứng dụng giao diện.

TypeScript được sử dụng để mô tả cấu trúc dữ liệu và kiểm tra kiểu trong quá trình phát triển. Các kiểu dữ liệu cho hồ sơ bệnh nhân, lịch hẹn, ca khám và phản hồi API giúp việc kết nối giữa các thành phần rõ ràng hơn. Tuy nhiên, kiểm tra kiểu khi phát triển không thay thế việc xác thực dữ liệu đầu vào tại thời điểm chạy và kiểm tra nghiệp vụ ở backend.

Tailwind CSS được sử dụng để xây dựng giao diện và điều chỉnh bố cục theo kích thước màn hình. Dự án tổ chức các thành phần dùng chung nhằm duy trì sự nhất quán giữa những không gian làm việc. Ngoài ra, các thư viện QR hỗ trợ tạo mã cho thông tin lịch hẹn và đọc mã trong những luồng có sử dụng tính năng này.

### 2.3.2. Công nghệ xử lý nghiệp vụ

**Nội dung nên viết**

- Ngôn ngữ và framework backend thực tế, kèm vai trò và lý do lựa chọn.
- Cách tổ chức các lớp tiếp nhận yêu cầu, xử lý nghiệp vụ và truy cập dữ liệu nếu có.
- Cơ chế trao đổi API và định dạng dữ liệu.
- Cơ chế xác thực, kiểm tra quyền và quản lý phiên.
- Kênh cập nhật thời gian thực và các tích hợp nghiệp vụ quan trọng.

> Chưa xác nhận trực tiếp framework backend trong lần soạn này. Thay phần trong dấu ngoặc vuông bằng thông tin từ dự án backend; không suy luận Spring Boot chỉ từ tên endpoint hay việc dùng PostgreSQL.

**Ví dụ nội dung cần hoàn thiện**

Backend được xây dựng bằng **[ngôn ngữ và framework thực tế]**, đảm nhiệm xử lý nghiệp vụ và cung cấp API cho frontend. Mã nguồn được tổ chức thành **[các lớp hoặc mô-đun thực tế]** nhằm phân chia trách nhiệm tiếp nhận yêu cầu, kiểm tra quy tắc nghiệp vụ và thao tác dữ liệu. Việc tập trung quy tắc tại backend giúp các yêu cầu được kiểm tra thống nhất, kể cả khi người dùng không gửi yêu cầu từ giao diện chính thức.

Frontend trao đổi với backend thông qua API sử dụng dữ liệu JSON. Các yêu cầu cần xác thực gửi access token theo cơ chế Bearer; mã frontend hiện có hỗ trợ làm mới phiên bằng refresh token. Backend cần kiểm tra tính hợp lệ của thông tin xác thực và quyền truy cập trước khi xử lý các chức năng liên quan đến bệnh viện, bệnh nhân và hồ sơ bệnh án.

Đối với thông báo, frontend có thành phần kết nối WebSocket sử dụng khung bản tin STOMP. Kênh này hỗ trợ tiếp nhận cập nhật mà không yêu cầu người dùng tải lại toàn bộ trang. Phạm vi dữ liệu được gửi qua kênh thời gian thực và cơ chế xác thực kết nối phải được mô tả theo cấu hình backend thực tế.

Hệ thống còn kết nối dịch vụ email và cổng thanh toán VNPay để phục vụ các nghiệp vụ tương ứng. Cần phân biệt rõ tích hợp đang chạy ở môi trường thử nghiệm với tích hợp đã được sử dụng trong môi trường vận hành thực tế.

### 2.3.3. Công nghệ lưu trữ và triển khai

**Nội dung nên viết**

- Cơ sở dữ liệu chính và lý do phù hợp với dữ liệu có nhiều quan hệ.
- Cách lưu tệp và liên kết metadata với dữ liệu nghiệp vụ.
- Vai trò cụ thể của kho dữ liệu tạm.
- Công cụ quản lý thay đổi cấu trúc dữ liệu nếu có.
- Môi trường triển khai thực tế của frontend, backend và các dịch vụ dữ liệu.
- Cấu hình kết nối, HTTPS, quản lý bí mật và sao lưu ở mức đã thực hiện.

**Ví dụ nội dung — phần dữ liệu dựa trên tài liệu thiết kế hiện có**

PostgreSQL được sử dụng để lưu trữ dữ liệu nghiệp vụ có cấu trúc như bệnh viện, nhân viên, hồ sơ bệnh nhân, lịch hẹn, ca khám, chỉ định và giao dịch thanh toán. Mô hình dữ liệu quan hệ phù hợp với nhu cầu liên kết các đối tượng và kiểm soát tính nhất quán giữa các bản ghi. Các ràng buộc dữ liệu cần phối hợp với kiểm tra nghiệp vụ để hạn chế trạng thái không hợp lệ.

Theo tài liệu thiết kế, Flyway được sử dụng để quản lý các phiên bản thay đổi cấu trúc cơ sở dữ liệu. Việc lưu các thay đổi dưới dạng migration hỗ trợ theo dõi lịch sử và tái lập cấu trúc dữ liệu giữa các môi trường theo trình tự xác định.

MinIO được sử dụng cho tệp nhị phân, còn PostgreSQL lưu thông tin mô tả và khóa tham chiếu đến đối tượng. Cách tổ chức này phân tách nội dung tệp khỏi dữ liệu quan hệ. Tài liệu thiết kế mô tả backend tạo URL ký có thời hạn để phục vụ truy cập tệp. Redis hỗ trợ lưu trữ dữ liệu tạm như OTP theo thời gian hiệu lực của nghiệp vụ.

**Mẫu điền phần triển khai**

Hệ thống được triển khai trong môi trường **[môi trường thực tế]**. Frontend được chạy trên **[nền tảng hoặc máy chủ]**, backend được chạy trên **[nền tảng hoặc máy chủ]** và PostgreSQL được đặt tại **[dịch vụ hoặc máy chủ dữ liệu]**. Redis và MinIO được cấu hình tại **[vị trí triển khai]**. Các thành phần kết nối thông qua **[cấu hình thực tế]**; thông tin cấu hình phụ thuộc môi trường được tách khỏi mã nguồn theo **[cách thực hiện thực tế]**.

Nếu sử dụng Docker, trình bày những thành phần đã đóng gói và cách phối hợp chạy chúng. Nếu chỉ chạy cục bộ để trình diễn, mô tả đúng môi trường cục bộ. Không bổ sung Docker, Kubernetes, AWS hoặc Vercel như công nghệ đã sử dụng khi chưa có minh chứng triển khai.

## Ghi chú hoàn thiện chương trước khi đưa vào báo cáo

- Xác nhận quy trình phát triển với cách nhóm đã làm; bổ sung các đợt và mốc tiến độ thực tế nếu cần.
- Điền framework backend và môi trường triển khai từ mã nguồn hoặc cấu hình đang dùng.
- Đối chiếu các đoạn mô tả phân quyền, luồng thanh toán và trạng thái ca khám với chương trình; đoạn mẫu chưa phải kết quả kiểm thử.
- Chốt phạm vi liên thông: các bệnh viện trong cùng hệ thống hay tích hợp phần mềm độc lập.
- Giữ chương này ở mức phương pháp và kiến trúc; đưa ERD đầy đủ, đặc tả UC và sơ đồ tuần tự chi tiết sang chương phân tích, thiết kế nếu bố cục báo cáo có chương đó.
- Bổ sung tài liệu tham khảo chính thức cho các công nghệ theo quy định trích dẫn của trường. Không dùng đoạn mẫu làm bằng chứng cho hiệu năng, bảo mật hoặc tuân thủ tiêu chuẩn.

## Nguồn nội bộ dùng để soạn bản này

- `package.json`: công nghệ và các phụ thuộc frontend.
- `next.config.ts`: cấu hình ứng dụng và chuyển tiếp đường dẫn WebSocket.
- `src/shared/lib/clinical-api.ts`: yêu cầu nghiệp vụ và Bearer token.
- `src/shared/lib/authenticated-fetch.ts`: xử lý làm mới phiên.
- `src/features/notifications/utils/notification-socket.ts`: kết nối thông báo WebSocket/STOMP.
- `docs/thiet-ke-he-thong/06-thiet-ke-co-so-du-lieu.md`: PostgreSQL, Flyway, Redis và MinIO theo tài liệu thiết kế.
- `docs/thiet-ke-he-thong/readme.md`: phạm vi và mốc đối chiếu của bộ tài liệu thiết kế.
