# Hồ sơ thiết kế hệ thống MedConnect

Bộ tài liệu dùng cho báo cáo ĐATN, đối chiếu mã nguồn FE `bfcf252`, BE `5cb102f` và PostgreSQL qua Flyway V1–V55 vào ngày 30/11/2026.

| Thứ tự | Tài liệu | Nội dung |
|---|---|---|
| 01 | [Sơ đồ tuần tự](01-sequence-diagram.md) | 20 luồng chính, từ xác thực và đặt lịch đến điều trị, viện phí, trả kết quả và công bố lịch |
| 02 | [Sơ đồ use case](02-use-case-diagram.md) | 55 mục tiêu nghiệp vụ theo tác nhân trong 5 sơ đồ, kèm [nguồn PlantUML](02-use-case.puml) |
| 03 | [Đặc tả use case](03-dac-ta-use-case.md) | Tiền điều kiện, luồng chính, hậu điều kiện, ngoại lệ và điểm vào cho 55 ca |
| 04 | [Kịch bản nghiệp vụ](04-scenario.md) | 17 kịch bản với dữ liệu giả định và kết quả mong đợi |
| 05 | [Luồng điều hướng](05-user-flow.md) | 5 sơ đồ nối các màn của bệnh nhân, lễ tân, nhân viên y tế và quản trị |
| 06 | [Thiết kế cơ sở dữ liệu](06-thiet-ke-co-so-du-lieu.md) | 4 ERD, danh mục 46 bảng, view phí khám và các ràng buộc trọng tâm |
| 07 | [Điểm vào FE và API BE](07-phu-luc-diem-vao.md) | Chỉ mục route và API để đối chiếu với source |

Mở các file Markdown trong trình xem hỗ trợ Mermaid. File `.puml` chứa năm sơ đồ use case với ký pháp UML. Có thể dùng định danh `SD`, `UC`, `SC` và `UF` để tham chiếu trong báo cáo.

Phạm vi là chức năng thể hiện trong mã nguồn tại các commit trên. Đặc tả ghi cả điểm vào qua API và thao tác từ FE. Các scenario là tiêu chí đối chiếu nghiệp vụ trên dữ liệu giả định.
