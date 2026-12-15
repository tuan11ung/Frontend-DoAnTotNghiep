import { BookingSuccessStep } from '@/src/features/booking/components/BookingSuccessStep';
import { PublicLayout } from '@/src/shared/components/layout/PublicLayout';
import { publicContentWidth } from '@/src/shared/components/layout/public-content-width';

const base = { appointmentId: 1, appointmentCode: 'APT-20261216-0012', price: 150000, originalPrice: 200000, insuranceDiscountAmount: 50000, insuranceDiscountPercent: 25, queueNumber: 12, patientId: 57, patientName: 'Đinh Hải Nam', patientGender: 'MALE' as const, patientMaskedNationalId: '0010******89', patientMaskedPhone: '09******21', hospitalId: 1, hospitalName: 'Bệnh viện Đại học Y Thủ Đô', roomName: 'Phòng Nội tiêu hóa 2', roomLocation: 'Tầng 2', appointmentDate: '2026-12-16', startTime: '08:30:00', endTime: '09:00:00', appointReason: 'Đau bụng vùng thượng vị 3 ngày', status: 'BOOKED', qrToken: 'demo-qr-token-123' };

export default function Page() {
  return <PublicLayout background="muted"><div className={`${publicContentWidth} py-6 sm:py-8`}>
    <BookingSuccessStep appointment={base as never} specialtyName="Nội tiêu hóa" />
  </div></PublicLayout>;
}
