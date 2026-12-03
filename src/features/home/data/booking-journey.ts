import type { LucideIcon } from 'lucide-react';
import {
  CalendarCheck2,
  CheckCircle2,
  Clock3,
  CreditCard,
  FileText,
  FlaskConical,
  QrCode,
  Stethoscope,
} from 'lucide-react';

export interface BookingJourneyStep {
  stepNumber: number;
  title: string;
  shortSummary: string;
  description: string;
  note: string;
  icon: LucideIcon;
  href?: string;
  action?: string;
}

export const BOOKING_JOURNEY_STEPS: readonly BookingJourneyStep[] = [
  {
    stepNumber: 1,
    title: 'Đặt lịch khám online & chọn thông tin',
    shortSummary: 'Chọn hồ sơ người khám, bệnh viện, chuyên khoa, hình thức khám và khung giờ hẹn.',
    description:
      'Chọn đúng hồ sơ người khám, bệnh viện, chuyên khoa, hình thức khám (BHYT hoặc Dịch vụ), khung giờ dự kiến đến và mô tả lý do khám. Sau khi xác nhận, hệ thống cấp mã lịch hẹn kèm mã QR.',
    note: 'Chuẩn bị thông tin cá nhân và thẻ BHYT nếu đăng ký khám theo chế độ BHYT.',
    icon: CalendarCheck2,
    href: '/booking',
    action: 'Bắt đầu đặt khám',
  },
  {
    stepNumber: 2,
    title: 'Check-in tại bệnh viện & thanh toán tiền khám',
    shortSummary: 'Xuất trình mã QR tại quầy lễ tân để check-in và thanh toán tiền khám nếu chưa đóng.',
    description:
      'Đến cơ sở y tế theo khung giờ đã chọn, xuất trình mã QR hoặc mã lịch hẹn để làm thủ tục check-in tại quầy lễ tân. Nếu chưa thanh toán trước đó, bạn hoàn tất thanh toán phí khám ngay tại bước này.',
    note: 'Nếu bạn đã thanh toán online tiền khám khi đặt lịch, lễ tân sẽ xác nhận nhanh để chuyển sang hàng chờ.',
    icon: QrCode,
    href: '/patient/appointments',
    action: 'Xem lịch hẹn của tôi',
  },
  {
    stepNumber: 3,
    title: 'Vào hàng chờ khám',
    shortSummary: 'Nhận số thứ tự và theo dõi tiến độ hàng chờ trực tiếp trên hệ thống hoặc tại phòng.',
    description:
      'Sau khi hoàn tất check-in và xác nhận phí khám, bạn được cấp số thứ tự vào hàng chờ của phòng khám. Có thể theo dõi thứ tự đang khám trực tuyến trên MedConnect hoặc trên màn hình gọi số tại sảnh.',
    note: 'Giữ thông báo hoặc màn hình theo dõi hàng chờ để chủ động có mặt trước khi đến lượt.',
    icon: Clock3,
    href: '/queue',
    action: 'Theo dõi hàng chờ',
  },
  {
    stepNumber: 4,
    title: 'Vào phòng khám & nhận chỉ định dịch vụ',
    shortSummary: 'Khi đến lượt gọi, bác sĩ thăm khám ban đầu và chỉ định xét nghiệm/CLS (nếu cần).',
    description:
      'Khi đến số thứ tự được gọi, bạn vào phòng khám để bác sĩ hỏi bệnh, thăm khám lâm sàng và kê chỉ định cận lâm sàng (xét nghiệm, chẩn đoán hình ảnh...) nếu cần đánh giá thêm.',
    note: 'Trường hợp không cần chỉ định dịch vụ cận lâm sàng, bác sĩ sẽ chẩn đoán, kê đơn và hoàn tất khám luôn (chuyển thẳng sang bước 7–8).',
    icon: Stethoscope,
  },
  {
    stepNumber: 5,
    title: 'Thanh toán tiền dịch vụ',
    shortSummary: 'Thanh toán chi phí các dịch vụ cận lâm sàng được chỉ định trước khi thực hiện.',
    description:
      'Kiểm tra khoản thu dịch vụ cận lâm sàng vừa được chỉ định (kèm mức BHYT chi trả nếu áp dụng) và thực hiện thanh toán tại quầy thu ngân hoặc qua cổng thanh toán trước khi di chuyển đến phòng dịch vụ.',
    note: 'Bạn có thể xem lại chi tiết hóa đơn và trạng thái thanh toán trong mục Thanh toán của tài khoản.',
    icon: CreditCard,
    href: '/patient/payments',
    action: 'Xem hóa đơn thanh toán',
  },
  {
    stepNumber: 6,
    title: 'Đi thực hiện dịch vụ',
    shortSummary: 'Đến phòng xét nghiệm hoặc chẩn đoán hình ảnh theo hướng dẫn để lấy mẫu, chụp chiếu.',
    description:
      'Di chuyển đến phòng xét nghiệm, X-quang, siêu âm... ghi trên phiếu chỉ định để kỹ thuật viên tiếp nhận và thực hiện dịch vụ. Kết quả từng dịch vụ sẽ được cập nhật trực tiếp lên hệ thống.',
    note: 'Bạn có thể theo dõi trạng thái từng chỉ định (chờ thực hiện, đang chờ kết quả, đã có kết quả) ngay trên MedConnect.',
    icon: FlaskConical,
    href: '/patient/results',
    action: 'Theo dõi tiến độ CLS',
  },
  {
    stepNumber: 7,
    title: 'Quay lại phòng khám nghe kết quả & kê thuốc',
    shortSummary: 'Về phòng khám ban đầu khi đủ kết quả để bác sĩ đọc kết luận và kê đơn thuốc.',
    description:
      'Sau khi có đủ kết quả cận lâm sàng, bạn quay lại phòng khám ban đầu để bác sĩ tổng hợp kết quả, đưa ra chẩn đoán xác định, giải thích tình trạng sức khỏe và kê đơn thuốc hoặc hướng dẫn điều trị.',
    note: 'Hãy hỏi rõ bác sĩ về liều dùng thuốc, lưu ý sinh hoạt và lịch tái khám nếu cần.',
    icon: FileText,
    href: '/patient/results',
    action: 'Xem kết quả & đơn thuốc',
  },
  {
    stepNumber: 8,
    title: 'Hoàn thành buổi khám',
    shortSummary: 'Lưu trọn hồ sơ khám, kết quả CLS, đơn thuốc và hóa đơn để tiện tra cứu lâu dài.',
    description:
      'Hoàn tất quy trình khám bệnh tại cơ sở. Toàn bộ thông tin lượt khám, kết quả xét nghiệm – chẩn đoán hình ảnh, đơn thuốc và hóa đơn đều được lưu trong tài khoản MedConnect để bạn tra cứu bất kỳ lúc nào.',
    note: 'Có thể mở lại hồ sơ khám bất cứ khi nào cần đối chiếu hoặc đặt lịch tái khám.',
    icon: CheckCircle2,
    href: '/patient/results',
    action: 'Mở Kết quả khám bệnh',
  },
];
