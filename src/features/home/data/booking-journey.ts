import type { LucideIcon } from 'lucide-react';
import { CalendarCheck2, FileText, FlaskConical, QrCode, Stethoscope } from 'lucide-react';

export type BookingJourneyPhase = 'Đặt lịch & Tiếp nhận' | 'Khám & Dịch vụ CLS' | 'Kết luận & Hoàn tất';

export interface BookingJourneyStep {
  stepNumber: number;
  phase: BookingJourneyPhase;
  title: string;
  shortTitle: string;
  tasks: readonly string[];
  /** Lưu ý ngắn; chỉ có ở bước thật sự cần nhắc. */
  note?: string;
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
  },
  {
    stepNumber: 2,
    phase: 'Đặt lịch & Tiếp nhận',
    title: 'Check-in & vào hàng chờ',
    shortTitle: 'Check-in & vào hàng chờ',
    tasks: [
      'Đến bệnh viện đúng giờ, xuất trình mã QR hoặc mã lịch hẹn tại quầy lễ tân',
      'Thanh toán tiền khám nếu chưa thanh toán online',
      'Nhận số thứ tự và theo dõi lượt khám trên app hoặc bảng số',
    ],
    icon: QrCode,
    href: '/queue',
    action: 'Theo dõi hàng chờ',
  },
  {
    stepNumber: 3,
    phase: 'Khám & Dịch vụ CLS',
    title: 'Vào phòng khám & nhận chỉ định',
    shortTitle: 'Vào phòng & nhận chỉ định',
    tasks: [
      'Vào phòng khám khi số thứ tự được gọi',
      'Trao đổi triệu chứng để bác sĩ thăm khám',
      'Nhận phiếu chỉ định dịch vụ (nếu cần)',
    ],
    note: 'Nếu không có chỉ định CLS, bác sĩ sẽ chẩn đoán và kê đơn luôn (bỏ qua bước 4).',
    icon: Stethoscope,
  },
  {
    stepNumber: 4,
    phase: 'Khám & Dịch vụ CLS',
    title: 'Thanh toán & thực hiện dịch vụ',
    shortTitle: 'Thanh toán & làm dịch vụ',
    tasks: [
      'Thanh toán tiền dịch vụ tại quầy hoặc online (cần thanh toán xong mới được làm dịch vụ)',
      'Tới phòng xét nghiệm / chẩn đoán hình ảnh, nộp phiếu hoặc mã lượt',
      'Chờ hệ thống cập nhật kết quả dịch vụ',
    ],
    icon: FlaskConical,
  },
  {
    stepNumber: 5,
    phase: 'Kết luận & Hoàn tất',
    title: 'Nghe kết quả & nhận đơn thuốc',
    shortTitle: 'Nghe kết quả & nhận đơn thuốc',
    tasks: [
      'Về phòng khám ban đầu khi có đủ kết quả CLS',
      'Nghe bác sĩ đọc kết quả và giải thích chẩn đoán',
      'Nhận đơn thuốc và dặn dò điều trị / tái khám',
    ],
    icon: FileText,
  },
];
