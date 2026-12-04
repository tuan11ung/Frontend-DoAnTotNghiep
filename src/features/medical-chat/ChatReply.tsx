import Link from 'next/link';
import type { GuidanceChatAnswer } from './chat-api';

export function ChatReply({ response, isCurrent, onClose }: {
  response: GuidanceChatAnswer;
  isCurrent: boolean;
  onClose: () => void;
}) {
  return <>
    <p className={`whitespace-pre-wrap wrap-anywhere${response.responseType === 'EMERGENCY_GUIDANCE' ? ' font-semibold text-red-700' : ''}`}>{response.message}</p>
    {response.responseType === 'EMERGENCY_GUIDANCE' && <a href="tel:115" className="font-bold text-red-700 underline">Gọi 115 ngay</a>}
    {response.specialty && <p className="font-semibold">Chuyên khoa: {response.specialty.name}</p>}
    {response.triageLevel === 'SEE_SOON' && <p className="text-amber-800">Bạn nên đi khám sớm. Nếu không có lịch phù hợp hoặc không thể chờ, hãy đến cơ sở y tế trực tiếp.</p>}
    {isCurrent && response.allowBooking && <>
      {response.responseType === 'NO_MATCH' && <p>Nếu đặt khám BHYT, bạn có thể chọn “Không rõ chuyên khoa” để lễ tân hỗ trợ phân khoa. Nếu đặt khám dịch vụ và chưa biết chọn khoa nào, bạn có thể liên hệ bộ phận tiếp đón để được hướng dẫn.</p>}
      <Link className="font-semibold text-blue-700 underline" href="/booking" onClick={onClose}>Đặt khám</Link>
    </>}
  </>;
}
