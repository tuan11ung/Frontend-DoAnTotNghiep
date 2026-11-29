export interface ChatSource {
  source: string;
  page?: number | null;
  text: string;
}

export interface ChatAnswer {
  answer: string;
  mode: string;
  sources: ChatSource[];
}

export function isChatAnswer(value: unknown): value is ChatAnswer {
  if (!value || typeof value !== 'object') return false;
  const data = value as Record<string, unknown>;
  return typeof data.answer === 'string' && typeof data.mode === 'string' && Array.isArray(data.sources)
    && data.sources.every((source: unknown) => {
      if (!source || typeof source !== 'object') return false;
      const item = source as Record<string, unknown>;
      return typeof item.source === 'string' && typeof item.text === 'string'
        && (item.page == null || (typeof item.page === 'number' && Number.isInteger(item.page) && item.page > 0));
    });
}

export async function sendChatMessage(message: string, signal: AbortSignal): Promise<ChatAnswer> {
  const response = await fetch('/api/public/ai-chats/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message }),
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
