'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { ChatAnswer, ChatSpecialty } from './chat-api';
import { ChatBookingFlow } from './ChatBookingFlow';

// Đường dẫn sang luồng đặt khám BHYT, mang theo chuyên khoa chatbot đã gợi ý.
export function bookingHref(specialty: ChatSpecialty | null): string {
  if (specialty === null) {
    return '/booking?mode=bhyt';
  }
  return '/booking?mode=bhyt&specialtyId=' + specialty.id;
}

// Nhắc an toàn cố định (bản nháp, cần nhân sự y tế duyệt).
const SAFETY_NOTE = 'Nếu triệu chứng nặng lên hoặc xuất hiện dấu hiệu nguy hiểm, hãy gọi 115 ngay.';

function needsSafetyNote(response: ChatAnswer): boolean {
  const bookable = response.responseType === 'RECOMMEND_SPECIALTY' || response.responseType === 'NO_MATCH';
  // Dịch vụ AI đã tự nối câu nhắc này vào cuối message: không hiện lại lần nữa.
  const alreadyInMessage = response.message.includes(SAFETY_NOTE);
  return bookable && !alreadyInMessage;
}

function EmergencyBlock({ message }: { message: string }) {
  return (
    <>
      <p className="whitespace-pre-wrap wrap-anywhere font-semibold text-danger">{message}</p>
      <a href="tel:115" className="font-bold text-danger underline">Gọi 115 ngay</a>
    </>
  );
}

// Chưa rõ chuyên khoa: chỉ dẫn sang trang đặt khám để chọn "Không rõ chuyên khoa".
function NoMatchBookingLink({ onClose }: { onClose: () => void }) {
  return (
    <>
      <p>
        Khi đặt khám BHYT, bạn có thể chọn “Không rõ chuyên khoa” để lễ tân hỗ trợ phân khoa.
        Nếu đặt khám dịch vụ và chưa biết chọn khoa nào, bạn có thể liên hệ bộ phận tiếp đón để được hướng dẫn.
      </p>
      <Link
        className="inline-block rounded-lg bg-primary px-3 py-2 text-base font-semibold text-white hover:bg-primary-pressed"
        href={bookingHref(null)}
        onClick={onClose}
      >
        Đặt khám BHYT
      </Link>
    </>
  );
}

// Đã có chuyên khoa: đặt lịch ngay trong khung chat, hoặc mở trang đặt khám đầy đủ.
function SpecialtyBooking({ specialty, reasonSuggestion, onClose }: {
  specialty: ChatSpecialty;
  reasonSuggestion: string;
  onClose: () => void;
}) {
  const [started, setStarted] = useState(false);
  const pageHref = bookingHref(specialty);

  if (started) {
    return (
      <ChatBookingFlow
        specialty={specialty}
        reasonSuggestion={reasonSuggestion}
        bookingPageHref={pageHref}
        onClose={onClose}
      />
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        className="rounded-lg bg-primary px-3 py-2 text-base font-semibold text-white hover:bg-primary-pressed"
        onClick={() => setStarted(true)}
      >
        Đặt lịch khám khoa {specialty.name}
      </button>
      <Link className="text-sm font-semibold text-primary underline" href={pageHref} onClick={onClose}>
        Mở trang đặt khám
      </Link>
    </div>
  );
}

export function ChatReply({ response, isCurrent, reasonSuggestion, onClose }: {
  response: ChatAnswer;
  isCurrent: boolean;
  reasonSuggestion: string;
  onClose: () => void;
}) {
  // Cấp cứu luôn được ưu tiên: chỉ hiện lời gọi 115, không có nút đặt khám.
  if (response.responseType === 'EMERGENCY_GUIDANCE') {
    return <EmergencyBlock message={response.message} />;
  }

  const showBooking = isCurrent && response.allowBooking;
  let bookingAction = null;
  if (showBooking && response.specialty !== null) {
    bookingAction = <SpecialtyBooking specialty={response.specialty} reasonSuggestion={reasonSuggestion} onClose={onClose} />;
  } else if (showBooking && response.responseType === 'NO_MATCH') {
    bookingAction = <NoMatchBookingLink onClose={onClose} />;
  }

  return (
    <>
      <p className="whitespace-pre-wrap wrap-anywhere">{response.message}</p>
      {response.specialty !== null && <p className="font-semibold">Chuyên khoa: {response.specialty.name}</p>}
      {response.triageLevel === 'SEE_SOON' && (
        <p className="text-amber-800">
          Bạn nên đi khám sớm. Nếu không có lịch phù hợp hoặc không thể chờ, hãy đến cơ sở y tế trực tiếp.
        </p>
      )}
      {bookingAction}
      {needsSafetyNote(response) && <p className="text-xs leading-5 text-ink-muted">{SAFETY_NOTE}</p>}
    </>
  );
}
