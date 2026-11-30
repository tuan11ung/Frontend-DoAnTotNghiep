# 02. Sơ đồ use case MedConnect

Các khung biểu diễn ranh giới hệ thống theo nhóm chức năng. Mỗi hình bầu dục là một mục tiêu nghiệp vụ và dùng cùng mã với [đặc tả](03-dac-ta-use-case.md). Các thao tác xem, tìm, tạo và cập nhật liên quan trực tiếp được gom vào cùng ca sử dụng. Có thể mở [nguồn PlantUML](02-use-case.puml) để xuất hình theo ký pháp UML.

## Cổng công khai, tài khoản và bệnh nhân

```mermaid
flowchart LR
    K["Tác nhân · Khách"]
    U["Tác nhân · Người dùng"]
    P["Tác nhân · Bệnh nhân / người đặt hộ"]
    V["Tác nhân · VNPAY"]
    subgraph MC["MedConnect"]
        direction TB
        UC01(["UC01 · Tra cứu cơ sở, bác sĩ và dịch vụ"])
        UC02(["UC02 · Xem bài viết và hướng dẫn sức khỏe"])
        UC03(["UC03 · Hỏi trợ lý AI"])
        UC04(["UC04 · Đăng ký và xác minh tài khoản"])
        UC05(["UC05 · Đăng nhập và quản lý phiên"])
        UC06(["UC06 · Khôi phục và đổi mật khẩu"])
        UC07(["UC07 · Quản lý hồ sơ cá nhân và người thân"])
        UC08(["UC08 · Quản lý dị ứng và tiền sử"])
        UC09(["UC09 · Quản lý quyền đọc bệnh sử"])
        UC10(["UC10 · Đặt khám dịch vụ online"])
        UC11(["UC11 · Đặt khám BHYT online"])
        UC12(["UC12 · Theo dõi, xem chi tiết và hủy lịch"])
        UC13(["UC13 · Thanh toán phí khám hoặc CLS online"])
        UC14(["UC14 · Xem lịch sử thanh toán"])
        UC15(["UC15 · Xem và đánh dấu thông báo"])
        UC16(["UC16 · Xem kết quả, chỉ định CLS và đơn thuốc"])
    end
    K --- UC01
    K --- UC02
    K --- UC03
    K --- UC04
    U --- UC05
    U --- UC06
    P --- UC07
    P --- UC08
    P --- UC09
    P --- UC10
    P --- UC11
    P --- UC12
    P --- UC13
    V --- UC13
    P --- UC14
    P --- UC15
    P --- UC16
```

## Lễ tân, bác sĩ và lãnh đạo

```mermaid
flowchart LR
    R["Tác nhân · Lễ tân"]
    D["Tác nhân · Bác sĩ"]
    P["Tác nhân · Bệnh nhân / người đặt hộ"]
    K["Tác nhân · Khách"]
    L["Tác nhân · Lãnh đạo"]
    subgraph MC["MedConnect"]
        direction TB
        UC17(["UC17 · Tra cứu, tạo hồ sơ và hỗ trợ tài khoản"])
        UC18(["UC18 · Đăng ký khám tại quầy"])
        UC19(["UC19 · Tra cứu lịch và check-in"])
        UC20(["UC20 · Phân chuyên khoa cho lịch BHYT đang chờ"])
        UC21(["UC21 · Chuyển lịch online đặt sai chuyên khoa"])
        UC22(["UC22 · Tra cứu và thu viện phí tiền mặt"])
        UC23(["UC23 · Xử lý hoàn tiền và lịch quá hạn"])
        UC24(["UC24 · Xem lịch làm việc và điều tiết tiếp nhận"])
        UC25(["UC25 · Theo dõi hàng chờ, gọi và xử lý vắng mặt"])
        UC26(["UC26 · Đọc hồ sơ và cập nhật tiền sử khi khám"])
        UC27(["UC27 · Ghi nhận lâm sàng và quản lý chẩn đoán"])
        UC28(["UC28 · Tạo, xem và hủy chỉ định CLS"])
        UC29(["UC29 · Xem kết quả CLS và tiếp tục chẩn đoán"])
        UC30(["UC30 · Kê thuốc, lưu kết luận và hoàn tất"])
        UC31(["UC31 · Cấp và sử dụng quyền truy cập khẩn cấp"])
        UC36(["UC36 · Xem ca khám đáng chú ý"])
    end
    R --- UC17
    R --- UC18
    R --- UC19
    R --- UC20
    R --- UC21
    R --- UC22
    R --- UC23
    D --- UC24
    D --- UC25
    P --- UC25
    K --- UC25
    D --- UC26
    D --- UC27
    D --- UC28
    D --- UC29
    D --- UC30
    R --- UC31
    D --- UC31
    L --- UC36
```

## Kỹ thuật viên cận lâm sàng

```mermaid
flowchart LR
    T["Tác nhân · KTV CLS"]
    subgraph MC["MedConnect"]
        direction TB
        UC32(["UC32 · Xem hàng chờ CLS theo phòng phụ trách"])
        UC33(["UC33 · Gọi, đánh vắng, xác nhận quay lại và tiếp nhận CLS"])
        UC34(["UC34 · Thực hiện và lưu tệp kết quả CLS"])
        UC35(["UC35 · Công bố kết quả CLS"])
    end
    T --- UC32
    T --- UC33
    T --- UC34
    T --- UC35
```

## Quản trị cơ sở

```mermaid
flowchart LR
    A["Tác nhân · Quản trị cơ sở"]
    subgraph MC["MedConnect"]
        direction TB
        UC37(["UC37 · Xem tổng quan và cập nhật cơ sở"])
        UC38(["UC38 · Quản lý chuyên khoa, phòng và liên kết dịch vụ"])
        UC39(["UC39 · Lập, nhập và công bố lịch tuần"])
        UC40(["UC40 · Quản lý nhân sự cơ sở"])
        UC41(["UC41 · Cấu hình giá khám theo trình độ"])
        UC42(["UC42 · Quản lý dịch vụ, nhóm áp dụng và giá CLS"])
        UC43(["UC43 · Quản lý chỉ số xét nghiệm"])
        UC44(["UC44 · Quản lý thuốc và tồn kho tại cơ sở"])
        UC45(["UC45 · Soạn, nhập URL và xuất bản bài viết cơ sở"])
    end
    A --- UC37
    A --- UC38
    A --- UC39
    A --- UC40
    A --- UC41
    A --- UC42
    A --- UC43
    A --- UC44
    A --- UC45
```

## Quản trị hệ thống và tích hợp

```mermaid
flowchart LR
    S["Tác nhân · Quản trị hệ thống"]
    B["Tác nhân · Tác vụ tự động BE"]
    V["Tác nhân · VNPAY"]
    P["Tác nhân · Bệnh nhân / người đặt hộ"]
    R["Tác nhân · Lễ tân"]
    subgraph MC["MedConnect"]
        direction TB
        UC46(["UC46 · Xem tổng quan hệ thống"])
        UC47(["UC47 · Quản lý cơ sở và quản trị viên cơ sở"])
        UC48(["UC48 · Quản lý danh mục chuyên khoa và ICD-10"])
        UC49(["UC49 · Quản lý hoạt chất và danh mục thuốc"])
        UC50(["UC50 · Quản lý nhóm dịch vụ và trình độ bác sĩ"])
        UC51(["UC51 · Quản lý bài viết sức khỏe hệ thống"])
        UC52(["UC52 · Tra cứu và xuất nhật ký hoạt động"])
        UC53(["UC53 · Gửi thông báo qua API quản trị"])
        UC54(["UC54 · Đối soát, cập nhật hàng chờ và theo dõi vòng đời"])
        UC55(["UC55 · Xem và xử lý lịch hẹn quá ngày"])
    end
    S --- UC46
    S --- UC47
    S --- UC48
    S --- UC49
    S --- UC50
    S --- UC51
    S --- UC52
    S --- UC53
    B --- UC54
    V --- UC54
    P --- UC55
    R --- UC55
```

