export interface ChatSource {
  source: string;
  page?: number | null;
  text: string;
}

export interface LegacyChatAnswer {
  answer: string;
  mode: string;
  sources: ChatSource[];
}

export interface GuidanceChatAnswer {
  responseType: 'ASK_FOLLOW_UP' | 'RECOMMEND_SPECIALTY' | 'EMERGENCY_GUIDANCE' | 'NO_MATCH' | 'OUT_OF_SCOPE';
  message: string;
  triageLevel: 'UNKNOWN' | 'NON_EMERGENCY' | 'SEE_SOON' | 'EMERGENCY';
  specialty: { id: number; code: string; name: string } | null;
  allowBooking: boolean;
}

export type ChatAnswer = LegacyChatAnswer | GuidanceChatAnswer;

export function isChatAnswer(value: unknown): value is ChatAnswer {
  if (!value || typeof value !== 'object') return false;
  const data = value as Record<string, unknown>;
  if ('responseType' in data) {
    const specialty = data.specialty;
    return ['ASK_FOLLOW_UP', 'RECOMMEND_SPECIALTY', 'EMERGENCY_GUIDANCE', 'NO_MATCH', 'OUT_OF_SCOPE'].includes(String(data.responseType))
      && ['UNKNOWN', 'NON_EMERGENCY', 'SEE_SOON', 'EMERGENCY'].includes(String(data.triageLevel))
      && typeof data.message === 'string' && typeof data.allowBooking === 'boolean'
      && (specialty === null || (typeof specialty === 'object' && specialty !== null
        && 'id' in specialty && typeof specialty.id === 'number'
        && 'code' in specialty && typeof specialty.code === 'string'
        && 'name' in specialty && typeof specialty.name === 'string'));
  }
  return typeof data.answer === 'string' && typeof data.mode === 'string' && Array.isArray(data.sources)
    && data.sources.every((source: unknown) => {
      if (!source || typeof source !== 'object') return false;
      const item = source as Record<string, unknown>;
      return typeof item.source === 'string' && typeof item.text === 'string'
        && (item.page == null || (typeof item.page === 'number' && Number.isInteger(item.page) && item.page > 0));
    });
}

export function chatRequestHistory(exchanges: readonly { question: string; response: ChatAnswer }[]) {
  return exchanges.filter((exchange): exchange is { question: string; response: GuidanceChatAnswer } => 'responseType' in exchange.response)
    .filter(({ question, response }) => question.trim().length > 0 && response.message.trim().length > 0
      && question.length <= 4000 && response.message.length <= 4000)
    .slice(-12).flatMap(({ question, response }) => [
      { role: 'user', content: question },
      { role: 'assistant', content: response.message, responseType: response.responseType,
        triageLevel: response.triageLevel, specialtyCode: response.specialty?.code ?? null },
    ]);
}

export async function sendChatMessage(message: string, signal: AbortSignal,
  exchanges: readonly { question: string; response: ChatAnswer }[] = []): Promise<ChatAnswer> {
  const response = await fetch('/api/public/ai-chats/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, history: chatRequestHistory(exchanges) }),
    cache: 'no-store',
    signal: AbortSignal.any([signal, AbortSignal.timeout(110000)]),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.success !== true) {
    throw new Error(result?.message || 'Không thể gửi câu hỏi. Vui lòng thử lại.');
  }
  const data = result.data;
  if (!isChatAnswer(data)) {
    throw new Error('Phản hồi chưa đầy đủ. Vui lòng thử lại.');
  }
  return data;
}
