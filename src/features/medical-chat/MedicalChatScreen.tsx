'use client';

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { LoaderCircle, Minus, Send, Trash2 } from 'lucide-react';
import { sendChatMessage } from './chat-api';
import { ChatReply } from './ChatReply';
import { appendChatHistory, clearChatHistory, HISTORY_LIMIT, useChatHistory } from './chat-history';

export function MedicalChatScreen({ active, onClose }: { active: boolean; onClose: () => void }) {
  const exchanges = useChatHistory();
  const [draft, setDraft] = useState('');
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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = draft.trim();
    if (!question || draft.length > 4000 || requestRef.current) return;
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
      <header className="flex shrink-0 items-center justify-between gap-2 bg-blue-600 px-4 py-3 text-white">
        <div>
          <h2 className="text-base font-bold">Trợ lý y tế</h2>
          <p className="mt-0.5 text-xs text-blue-100">
            Hỗ trợ chọn chuyên khoa
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button type="button" aria-label="Xóa hội thoại" title="Xóa hội thoại trên trình duyệt"
            disabled={!exchanges.length || pending !== null}
            onClick={() => { setStorageError(!clearChatHistory()); setError(''); inputRef.current?.focus(); }}
            className="rounded-lg p-2 hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-white disabled:opacity-40">
            <Trash2 aria-hidden="true" className="size-4" />
          </button>
          <button type="button" aria-label="Thu nhỏ khung chat" onClick={onClose}
            className="rounded-lg p-2 hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-white">
            <Minus aria-hidden="true" className="size-5" />
          </button>
        </div>
      </header>
      <p className="shrink-0 border-b border-slate-100 bg-blue-50 px-4 py-2 text-xs leading-5 text-slate-600">
        Câu trả lời của chatbot chỉ nhằm mục đích tư vấn và cung cấp thông tin. Để được chẩn đoán y tế chính xác, vui lòng hỏi ý kiến của bác sĩ.
      </p>
      <div ref={scrollRef} role="log" aria-label="Hội thoại tra cứu y tế" aria-live="polite" aria-relevant="additions"
        className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain bg-white px-3 py-4">
        {!exchanges.length && !pending && <div className="rounded-xl bg-slate-50 p-3 text-sm leading-6 text-slate-600">
          Xin chào! Bạn muốn tìm hiểu về triệu chứng hay bệnh nào?
          <p className="mt-1 text-xs text-slate-500">Hội thoại được lưu trên trình duyệt này. Bạn có thể xóa bằng biểu tượng thùng rác.</p>
        </div>}
        {exchanges.map(({ id, question, response }) => (
          <article key={id} className="space-y-2">
            <div className="ml-auto w-fit max-w-[90%] rounded-xl bg-blue-600 px-3 py-2 text-sm text-white">
              <p className="whitespace-pre-wrap wrap-anywhere">{question}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 text-sm leading-6 text-slate-800">
              {'responseType' in response ? <ChatReply response={response} isCurrent={id === exchanges.at(-1)?.id} onClose={onClose} /> : <><p className="mb-1 text-[11px] font-semibold text-slate-500">
                {response.mode === 'pinecone-openai' ? 'AI · OpenAI + Pinecone' : response.mode === 'local-search' ? 'Demo · Tra cứu PDF' : 'Phản hồi mô phỏng'}
              </p>
              <p className="whitespace-pre-wrap wrap-anywhere">{response.answer}</p>
              <details className="mt-3 border-t border-slate-200 pt-2">
                <summary className="cursor-pointer text-xs font-semibold text-blue-700">Nguồn tham khảo ({response.sources.length})</summary>
                {!response.sources.length && <p className="mt-2 text-xs text-slate-500">Không có nguồn phù hợp trong tài liệu.</p>}
                {response.sources.map((source, index) => (
                  <details key={index} className="mt-2 rounded-lg border border-slate-200 bg-white p-2">
                    <summary className="cursor-pointer wrap-anywhere text-xs text-blue-700">[{index + 1}] {source.source} · {source.page != null ? 'Trang ' + source.page : 'Chưa có số trang'}</summary>
                    <p className="mt-2 whitespace-pre-wrap wrap-anywhere text-xs leading-5 text-slate-600">{source.text}</p>
                  </details>
                ))}
              </details></>}
            </div>
          </article>
        ))}
        {pending && <div className="space-y-2">
          <p className="ml-auto w-fit max-w-[90%] whitespace-pre-wrap rounded-xl bg-blue-600 px-3 py-2 text-sm wrap-anywhere text-white">{pending}</p>
          <p role="status" className="flex items-center gap-2 text-xs text-slate-500"><LoaderCircle aria-hidden="true" className="size-4 animate-spin" />Đang tra cứu và trả lời…</p>
        </div>}
      </div>
      <form onSubmit={handleSubmit} className="shrink-0 border-t border-slate-200 bg-white p-3">
        {!exchanges.length && !pending && <div className="mb-2 flex flex-wrap gap-1.5" aria-label="Câu hỏi mẫu">
          {['Xin chào.', 'Tôi muốn đặt khám bệnh viện sớm nhất có thể'].map(example => (
            <button key={example} type="button" onClick={() => { setDraft(example); setError(''); inputRef.current?.focus(); }}
              className="rounded-lg border border-blue-100 px-2 py-1 text-xs text-blue-700 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600">{example}</button>
          ))}
        </div>}
        <label htmlFor="medical-chat-question" className="sr-only">Câu hỏi của bạn</label>
        <div className="flex items-end gap-2">
          <textarea ref={inputRef} id="medical-chat-question" name="message" value={draft} maxLength={4000} rows={2} required
            readOnly={pending !== null} onChange={event => setDraft(event.target.value)} onKeyDown={handleInputKeyDown}
            aria-describedby={'medical-chat-hint' + (error ? ' medical-chat-error' : '')}
            placeholder="Nhập câu hỏi của bạn…"
            className="block min-w-0 flex-1 resize-none rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-2 focus:outline-blue-100 read-only:bg-slate-50" />
          <button type="submit" disabled={!draft.trim() || pending !== null} aria-label={error ? 'Gửi lại câu hỏi' : 'Gửi câu hỏi'}
            className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-40">
            {pending ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <Send aria-hidden="true" className="size-4" />}
          </button>
        </div>
        {error && <p id="medical-chat-error" role="alert" className="mt-2 text-xs text-red-700">{error} Câu hỏi vẫn được giữ để gửi lại.</p>}
        {storageError && <p role="alert" className="mt-2 text-xs text-amber-800">Không ghi được vào bộ nhớ trình duyệt. Hội thoại mới chỉ được giữ trong lần mở website này.</p>}
        <p id="medical-chat-hint" className="mt-2 text-xs leading-4 text-slate-500">Enter để gửi · Alt+Enter để xuống dòng</p>
        <p className="text-[10px] leading-4 text-slate-500">{draft.length}/4000 ký tự · Lưu {HISTORY_LIMIT} lượt gần nhất trên thiết bị.</p>
      </form>
    </div>
  );
}
