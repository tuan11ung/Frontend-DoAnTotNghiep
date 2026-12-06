// Hợp đồng với BE: POST /api/public/ai-chats/send. Chỉ còn một schema phản hồi duy nhất.

export type ChatResponseType =
  | 'ASK_FOLLOW_UP'
  | 'RECOMMEND_SPECIALTY'
  | 'EMERGENCY_GUIDANCE'
  | 'NO_MATCH'
  | 'OUT_OF_SCOPE';

export type ChatTriageLevel = 'UNKNOWN' | 'NON_EMERGENCY' | 'SEE_SOON' | 'EMERGENCY';

export interface ChatSpecialty {
  id: number;
  code: string;
  name: string;
}

// Tương đương DTO phản hồi của BE (AiChatReply).
export interface ChatAnswer {
  responseType: ChatResponseType;
  message: string;
  triageLevel: ChatTriageLevel;
  specialty: ChatSpecialty | null;
  allowBooking: boolean;
}

export interface ChatExchangeData {
  question: string;
  response: ChatAnswer;
}

const RESPONSE_TYPES: string[] = ['ASK_FOLLOW_UP', 'RECOMMEND_SPECIALTY', 'EMERGENCY_GUIDANCE', 'NO_MATCH', 'OUT_OF_SCOPE'];
const TRIAGE_LEVELS: string[] = ['UNKNOWN', 'NON_EMERGENCY', 'SEE_SOON', 'EMERGENCY'];
const MAX_TEXT_LENGTH = 4000;
const MAX_HISTORY_TURNS = 12;

// BE bỏ trường null khỏi JSON (non_null), nên `specialty` có thể vắng mặt thay vì là null.
function isChatSpecialty(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value !== 'object') return false;
  const specialty = value as Record<string, unknown>;
  return typeof specialty.id === 'number'
    && typeof specialty.code === 'string'
    && typeof specialty.name === 'string';
}

export function isChatAnswer(value: unknown): boolean {
  if (value === null || typeof value !== 'object') return false;
  const data = value as Record<string, unknown>;
  return RESPONSE_TYPES.includes(String(data.responseType))
    && TRIAGE_LEVELS.includes(String(data.triageLevel))
    && typeof data.message === 'string'
    && typeof data.allowBooking === 'boolean'
    && isChatSpecialty(data.specialty);
}

// Chuẩn hóa: specialty vắng mặt được đổi thành null để phần còn lại của FE chỉ phải xử lý một dạng.
export function normalizeChatAnswer(data: ChatAnswer): ChatAnswer {
  let specialty: ChatSpecialty | null = null;
  if (data.specialty !== null && data.specialty !== undefined) {
    specialty = data.specialty;
  }
  return {
    responseType: data.responseType,
    message: data.message,
    triageLevel: data.triageLevel,
    specialty,
    allowBooking: data.allowBooking,
  };
}

function specialtyCodeOf(response: ChatAnswer): string | null {
  if (response.specialty === null) return null;
  return response.specialty.code;
}

function isSendable(exchange: ChatExchangeData): boolean {
  const question = exchange.question;
  const message = exchange.response.message;
  return question.trim().length > 0 && question.length <= MAX_TEXT_LENGTH
    && message.trim().length > 0 && message.length <= MAX_TEXT_LENGTH;
}

// Chuyển các lượt hội thoại đã lưu thành `history` BE yêu cầu (user rồi assistant, xen kẽ).
export function chatRequestHistory(exchanges: readonly ChatExchangeData[]) {
  const recent = exchanges.filter(isSendable).slice(-MAX_HISTORY_TURNS);
  const history: Array<Record<string, unknown>> = [];
  for (const exchange of recent) {
    history.push({ role: 'user', content: exchange.question });
    history.push({
      role: 'assistant',
      content: exchange.response.message,
      responseType: exchange.response.responseType,
      triageLevel: exchange.response.triageLevel,
      specialtyCode: specialtyCodeOf(exchange.response),
    });
  }
  return history;
}

export async function sendChatMessage(
  message: string,
  signal: AbortSignal,
  exchanges: readonly ChatExchangeData[] = [],
): Promise<ChatAnswer> {
  const response = await fetch('/api/public/ai-chats/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, history: chatRequestHistory(exchanges) }),
    cache: 'no-store',
    signal: AbortSignal.any([signal, AbortSignal.timeout(110000)]),
  });
  const result = await response.json().catch(() => null);
  const succeeded = response.ok && result !== null && result.success === true;
  if (!succeeded) {
    let reason = 'Không thể gửi câu hỏi. Vui lòng thử lại.';
    if (result !== null && typeof result.message === 'string' && result.message.length > 0) {
      reason = result.message;
    }
    throw new Error(reason);
  }
  const data = result.data;
  if (!isChatAnswer(data)) {
    throw new Error('Phản hồi chưa đầy đủ. Vui lòng thử lại.');
  }
  return normalizeChatAnswer(data);
}
