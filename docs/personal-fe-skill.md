Global rule:
- ưu tiên sử dụng các component đã có: Modal, Dropdown, Searchbar, ToastMessage, Pagination, ScrollableTable...
- không thêm button Làm mới thông tin (để refresh trang) nếu không được chỉ định trong prompt
- Chỉ phân hệ bệnh nhân (/patient) mới làm giao diện mobile và desktop, các phân hệ còn lại thì chỉ làm desktop

Modal.tsx
- không tạo card cho các nhóm thông tin trong Modal.tsx
- khi gặp giao diện có sử dụng diaglog, kiểm tra xem dialog đó đã dùng component Modal.tsx chưa, chưa thì dùng

DetailModal.tsx
DetailModal quản lý khung modal, header, badge và nút đóng, dùng lại Modal.tsx.
DetailInformationSection quản lý tiêu đề nhóm, giãn dòng, nhãn màu nhạt và giá trị thiếu hiển thị “Chưa cập nhật” cùng mức nhạt.

Styling phân hệ lễ tân
- Nguồn chuẩn là src/shared/components/record-typography.css. Chỉnh token theo vai trò tại .record-ui thay vì sửa từng màn.
- RecordStyleProvider trong ReceptionDataProvider áp dụng chế độ này cho WorkspaceLayout và Modal, gồm modal mở qua portal.
- Nội dung 13px/22px, nhãn chỉ đọc 13px/22px, heading nhóm 16px/24px, tiêu đề trang/modal 18px/26px, chữ phụ 12px/18px, badge 13px/18px.
- Không dùng zoom để thu nhỏ giao diện lễ tân. Dùng data-record-* và data-detail-* trên component chung để nhận kiểu hiển thị.

- Khi ghép main: RecordStyleProvider chỉ bật cho lễ tân; admin giữ admin-typography.css và medconnect-admin-scope. Không bật provider trong layout /admin.

Typography admin
- Token chữ được khai báo chung cho .record-ui và .medconnect-admin-scope trong record-typography.css; token bố cục vẫn chỉ thuộc .record-ui.
- admin-typography.css ánh xạ mc-* sang token chữ chung trong phạm vi admin, gồm font-size, line-height và font-weight. Không đổi các fallback :root.
- Không bật RecordStyleProvider cho admin: màu, padding, control, modal và các hành vi admin giữ nguyên.
- KPI giữ mc-kpi-value; bảng lịch có data-mc-specialized để giữ chữ chuyên biệt. Popover phân công có scope admin riêng vì được mở qua portal.
- Tên bệnh viện và tên user header dùng identity 14px/20px; nhãn chỉ đọc dùng data-mc-detail-label 13px/22px, weight 500.
