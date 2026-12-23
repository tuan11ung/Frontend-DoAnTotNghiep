'use client';

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { LoaderCircle, Maximize2, Minimize2, Minus, Send, Trash2 } from 'lucide-react';
import { sendChatMessage } from './chat-api';
import { ChatReply } from './ChatReply';
import { appendChatHistory, clearChatHistory, HISTORY_LIMIT, useChatHistory } from './chat-history';

// Gợi ý "lý do khám" khi đặt lịch trong chat: ghép các câu bệnh nhân đã kể (bệnh nhân vẫn sửa được).
function buildReasonSuggestion(exchanges: readonly { question: string }[]): string {
  const questions: string[] = [];
  for (const exchange of exchanges) {
    questions.push(exchange.question.trim());
  }
  return questions.join('; ').slice(0, 500);
}

export function MedicalChatPanel({ active, expanded, onToggleExpanded, onClose, draftRequest }: {
  active: boolean;
  expanded: boolean;
  onToggleExpanded: () => void;
  onClose: () => void;
  draftRequest: { text: string; id: number } | null;
}) {
  const exchanges = useChatHistory();
  let lastExchangeId = '';
  if (exchanges.length > 0) {
    lastExchangeId = exchanges[exchanges.length - 1].id;
  }
  const reasonSuggestion = buildReasonSuggestion(exchanges);
  const [draft, setDraft] = useState('');
  const [appliedDraftId, setAppliedDraftId] = useState(0);
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [storageError, setStorageError] = useState(false);
  const requestRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => requestRef.current?.abort(), []);
  useEffect(() => {
    if (active) inputRef.current?.focus();
  }, [active]);
  // Điền sẵn câu gợi ý từ nơi khác (vd. trang chủ). Chỉ điền, không tự gửi.
  // So sánh id đã áp dụng ngay khi render (không setState trong effect) để tránh render thừa.
  if (draftRequest && draftRequest.id !== appliedDraftId) {
    setAppliedDraftId(draftRequest.id);
    setDraft(draftRequest.text);
    setError('');
  }
  useEffect(() => {
    if (draftRequest) inputRef.current?.focus();
  }, [draftRequest]);
  useEffect(() => {
    if (active && scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [exchanges, pending, active]);

  function handleInputKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
    event.preventDefault();
    if (requestRef.current) return;

    const input = event.currentTarget;
    if (!event.altKey) {
      if (!event.repeat) input.form?.requestSubmit();
      return;
    }

    const { selectionStart, selectionEnd, value, maxLength } = input;
    if (value.length - (selectionEnd - selectionStart) >= maxLength) return;
    input.setRangeText('\n', selectionStart, selectionEnd, 'end');
    setDraft(input.value);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (draft.length > 4000) return;
    void sendQuestion(draft.trim());
  }

  // Bấm câu hỏi mẫu là gửi luôn. Vẫn ghi vào ô nhập để khi gửi lỗi thì bấm nút Gửi lại được.
  function sendExample(example: string) {
    setDraft(example);
    void sendQuestion(example);
  }

  async function sendQuestion(question: string) {
    if (!question || requestRef.current) return;
    const controller = new AbortController();
    requestRef.current = controller;
    inputRef.current?.focus();
    setPending(question);
    setError('');
    try {
      const response = await sendChatMessage(question, controller.signal, exchanges);
      setStorageError(!appendChatHistory(question, response));
      setDraft('');
    } catch (cause) {
      if (controller.signal.aborted) return;
      setError(cause instanceof Error && cause.name === 'TimeoutError'
        ? 'Đã hết thời gian chờ. Bạn có thể gửi lại câu hỏi.'
        : cause instanceof Error ? cause.message : 'Không thể kết nối. Vui lòng thử lại.');
    } finally {
      if (!controller.signal.aborted) {
        requestRef.current = null;
        setPending(null);
      }
    }
  }

  return (
    <div className="flex h-full min-h-0 w-full flex-col">
      <header className="flex shrink-0 items-center justify-between gap-2 bg-primary px-4 py-3 text-white">
        <div>
          <h2 className="text-lg font-bold">Trợ lý y tế</h2>
          <p className="mt-0.5 text-sm text-white/80">
            Hỗ trợ chọn chuyên khoa
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button type="button" aria-label="Xóa hội thoại" title="Xóa hội thoại trên trình duyệt"
            disabled={!exchanges.length || pending !== null}
            onClick={() => { setStorageError(!clearChatHistory()); setError(''); inputRef.current?.focus(); }}
            className="rounded-lg p-2 hover:bg-primary-pressed focus-visible:outline-2 focus-visible:outline-white disabled:opacity-40">
            <Trash2 aria-hidden="true" className="size-4" />
          </button>
          <button type="button" onClick={onToggleExpanded} aria-pressed={expanded}
            aria-label={expanded ? 'Thu hẹp khung chat' : 'Mở rộng khung chat'} title={expanded ? 'Thu hẹp' : 'Mở rộng'}
            className="hidden rounded-lg p-2 hover:bg-primary-pressed focus-visible:outline-2 focus-visible:outline-white sm:block">
            {expanded ? <Minimize2 aria-hidden="true" className="size-4" /> : <Maximize2 aria-hidden="true" className="size-4" />}
          </button>
          <button type="button" aria-label="Thu nhỏ khung chat" onClick={onClose}
            className="rounded-lg p-2 hover:bg-primary-pressed focus-visible:outline-2 focus-visible:outline-white">
            <Minus aria-hidden="true" className="size-5" />
          </button>
        </div>
      </header>
      <p className="shrink-0 border-b border-tint-border bg-tint px-4 py-2 text-sm leading-5 text-ink-muted">
        Câu trả lời của chatbot chỉ nhằm mục đích tư vấn và cung cấp thông tin. Để được chẩn đoán y tế chính xác, vui lòng hỏi ý kiến của bác sĩ.
      </p>
      <div ref={scrollRef} role="log" aria-label="Hội thoại tra cứu y tế" aria-live="polite" aria-relevant="additions"
        className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain bg-white px-3 py-4">
        {!exchanges.length && !pending && <div className="rounded-xl bg-tint p-3 text-base leading-6 text-ink">
          Xin chào! Bạn muốn đặt khám chuyên khoa nào?
          <p className="mt-1 text-xs leading-4 text-ink-muted">Hội thoại được lưu trên trình duyệt này. Bạn có thể xóa bằng biểu tượng thùng rác.</p>
        </div>}
        {exchanges.map(({ id, question, response }) => (
          <article key={id} className="space-y-2">
            <div className="ml-auto w-fit max-w-[90%] rounded-xl bg-primary px-3 py-2 text-base leading-6 font-medium text-white">
              <p className="whitespace-pre-wrap wrap-anywhere">{question}</p>
            </div>
            <div className="rounded-xl bg-tint p-3 text-base leading-6 font-medium text-ink">
              <ChatReply response={response} isCurrent={id === lastExchangeId} reasonSuggestion={reasonSuggestion} onClose={onClose} />
            </div>
          </article>
        ))}
        {pending && <div className="space-y-2">
          <p className="ml-auto w-fit max-w-[90%] whitespace-pre-wrap rounded-xl bg-primary px-3 py-2 text-base leading-6 font-medium wrap-anywhere text-white">{pending}</p>
          <p role="status" className="flex items-center gap-2 text-sm text-ink-muted"><LoaderCircle aria-hidden="true" className="size-4 animate-spin" />Đang tra cứu và trả lời…</p>
        </div>}
      </div>
      <form onSubmit={handleSubmit} className="shrink-0 border-t border-tint-border bg-white p-3">
        {!exchanges.length && !pending && <div className="mb-2 flex flex-wrap gap-1.5" aria-label="Câu hỏi mẫu">
          {['Xin chào.', 'Tôi muốn đặt khám bệnh viện sớm nhất có thể'].map(example => (
            <button key={example} type="button" onClick={() => sendExample(example)}
              className="rounded-lg border border-tint-border px-2.5 py-1.5 text-sm font-semibold text-primary hover:bg-tint focus-visible:outline-2 focus-visible:outline-primary-pressed">{example}</button>
          ))}
        </div>}
        <label htmlFor="medical-chat-question" className="sr-only">Câu hỏi của bạn</label>
        <div className="flex items-end gap-2">
          <textarea ref={inputRef} id="medical-chat-question" name="message" value={draft} maxLength={4000} rows={2} required
            readOnly={pending !== null} onChange={event => setDraft(event.target.value)} onKeyDown={handleInputKeyDown}
            aria-describedby={'medical-chat-hint' + (error ? ' medical-chat-error' : '')}
            placeholder="Nhập câu hỏi của bạn…"
            className="block min-w-0 flex-1 resize-none rounded-lg border border-tint-border px-3 py-2 text-base leading-6 font-medium text-ink placeholder:text-ink-muted focus:border-primary-pressed focus:outline-2 focus:outline-tint-border read-only:bg-tint" />
          <button type="submit" disabled={!draft.trim() || pending !== null} aria-label={error ? 'Gửi lại câu hỏi' : 'Gửi câu hỏi'}
            className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary text-white hover:bg-primary-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pressed disabled:cursor-not-allowed disabled:opacity-40">
            {pending ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <Send aria-hidden="true" className="size-4" />}
          </button>
        </div>
        {error && <p id="medical-chat-error" role="alert" className="mt-2 text-xs leading-4 text-danger">{error} Câu hỏi vẫn được giữ để gửi lại.</p>}
        {storageError && <p role="alert" className="mt-2 text-xs leading-4 text-amber-800">Không ghi được vào bộ nhớ trình duyệt. Hội thoại mới chỉ được giữ trong lần mở website này.</p>}
        <p id="medical-chat-hint" className="mt-2 text-xs leading-4 text-ink-muted">Enter để gửi · Alt+Enter để xuống dòng</p>
        <p className="text-xs leading-4 text-ink-muted">{draft.length}/4000 ký tự · Lưu {HISTORY_LIMIT} lượt gần nhất trên thiết bị.</p>
      </form>
    </div>
  );
}
