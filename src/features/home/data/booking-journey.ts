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

export type BookingJourneyPhase = 'Đặt lịch & Tiếp nhận' | 'Khám & Dịch vụ CLS' | 'Kết luận & Hoàn tất';

export interface BookingJourneyStep {
  stepNumber: number;
  phase: BookingJourneyPhase;
  optionalCls?: boolean;
  title: string;
  shortTitle: string;
  tasks: readonly string[];
  note: string;
  icon: LucideIcon;
  href?: string;
  action?: string;
}

export const BOOKING_JOURNEY_STEPS: readonly BookingJourneyStep[] = [
  {
    stepNumber: 1,
    phase: 'Đặt lịch & Tiếp nhận',
    title: 'Đặt lịch khám trực tuyến',
    shortTitle: 'Đặt lịch khám online',
    tasks: [
      'Chọn hồ sơ người bệnh',
      'Chọn chuyên khoa, bệnh viện và hình thức khám',
      'Chọn khung giờ khám và xác nhận',
    ],
    note: 'Chuẩn bị giấy tờ cá nhân và thẻ bảo hiểm y tế (nếu khám BHYT).',
    icon: CalendarCheck2,
    href: '/booking',
    action: 'Bắt đầu đặt khám',
  },
  {
    stepNumber: 2,
    phase: 'Đặt lịch & Tiếp nhận',
    title: 'Check-in & đóng tiền khám',
    shortTitle: 'Check-in & đóng tiền khám',
    tasks: [
      'Đến bệnh viện đúng khung giờ đã đặt',
      'Xuất trình mã QR hoặc mã lịch hẹn tại quầy lễ tân',
      'Thanh toán tiền khám nếu chưa đóng trước đó',
    ],
    note: 'Nếu đã thanh toán online tiền khám, quầy sẽ xác nhận nhanh vào hàng chờ.',
    icon: QrCode,
    href: '/patient/appointments',
    action: 'Xem lịch hẹn của tôi',
  },
  {
    stepNumber: 3,
    phase: 'Đặt lịch & Tiếp nhận',
    title: 'Vào hàng chờ phòng khám',
    shortTitle: 'Vào hàng chờ phòng khám',
    tasks: [
      'Nhận số thứ tự khám của bạn',
      'Theo dõi lượt khám trên app hoặc bảng số',
      'Có mặt gần phòng khám khi sắp đến lượt',
    ],
    note: 'Bật thông báo để không bỏ lỡ lượt gọi vào phòng khám.',
    icon: Clock3,
    href: '/queue',
    action: 'Theo dõi hàng chờ',
  },
  {
    stepNumber: 4,
    phase: 'Khám & Dịch vụ CLS',
    title: 'Vào phòng khám & nhận chỉ định',
    shortTitle: 'Vào phòng & nhận chỉ định',
    tasks: [
      'Vào phòng khám khi số thứ tự được gọi',
      'Trao đổi triệu chứng để bác sĩ thăm khám',
      'Nhận phiếu chỉ định dịch vụ (nếu cần)',
    ],
    note: 'Nếu không có chỉ định CLS, bác sĩ sẽ chẩn đoán và kê đơn luôn.',
    icon: Stethoscope,
  },
  {
    stepNumber: 5,
    phase: 'Khám & Dịch vụ CLS',
    optionalCls: true,
    title: 'Thanh toán tiền dịch vụ',
    shortTitle: 'Thanh toán tiền dịch vụ',
    tasks: [
      'Kiểm tra danh sách dịch vụ và mức BHYT',
      'Thanh toán chi phí tại quầy hoặc online',
      'Xác nhận hóa đơn dịch vụ trên hệ thống',
    ],
    note: 'Xem lại chi tiết các khoản thu bất cứ lúc nào trong mục Thanh toán.',
    icon: CreditCard,
    href: '/patient/payments',
    action: 'Xem hóa đơn thanh toán',
  },
  {
    stepNumber: 6,
    phase: 'Khám & Dịch vụ CLS',
    optionalCls: true,
    title: 'Đi thực hiện dịch vụ',
    shortTitle: 'Đi thực hiện dịch vụ',
    tasks: [
      'Di chuyển tới phòng xét nghiệm / chẩn đoán hình ảnh',
      'Nộp phiếu hoặc mã lượt cho kỹ thuật viên',
      'Chờ hệ thống cập nhật kết quả dịch vụ',
    ],
    note: 'Bạn có thể theo dõi dịch vụ nào đã có kết quả trong mục Kết quả khám.',
    icon: FlaskConical,
  },
  {
    stepNumber: 7,
    phase: 'Kết luận & Hoàn tất',
    title: 'Nghe kết quả & nhận đơn thuốc',
    shortTitle: 'Nghe kết quả & nhận đơn thuốc',
    tasks: [
      'Về phòng khám ban đầu khi có đủ kết quả CLS',
      'Nghe bác sĩ đọc kết quả và giải thích chẩn đoán',
      'Nhận đơn thuốc và dặn dò điều trị / tái khám',
    ],
    note: 'Hỏi kỹ bác sĩ về liều dùng thuốc và các dấu hiệu cần theo dõi.',
    icon: FileText,
    href: '/patient/results',
    action: 'Xem kết quả & đơn thuốc',
  },
  {
    stepNumber: 8,
    phase: 'Kết luận & Hoàn tất',
    title: 'Hoàn thành buổi khám',
    shortTitle: 'Hoàn thành buổi khám',
    tasks: [
      'Kết thúc lượt khám và hoàn tất thủ tục tại cơ sở',
      'Kiểm tra đơn thuốc, kết quả và hóa đơn trên MedConnect',
      'Theo dõi lịch tái khám (nếu có) trên tài khoản',
    ],
    note: 'Toàn bộ hồ sơ khám được lưu lâu dài để tiện tra cứu về sau.',
    icon: CheckCircle2,
  },
];
