'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { DetailModal } from './DetailModal';

interface ConfirmationOptions {
  title?: string;
  confirmLabel?: string;
  danger?: boolean;
}

interface Request extends ConfirmationOptions {
  message: string;
  input: boolean;
}

/** Native-confirm equivalent using the workspace dialog, including cancellation on unmount. */
export function useRecordConfirmation() {
  const pending = useRef<((value: string | null) => void) | null>(null);
  const [request, setRequest] = useState<Request | null>(null);
  const [value, setValue] = useState('');
  useEffect(() => () => { pending.current?.(null); pending.current = null; }, []);

  const ask = useCallback((message: string, input: boolean, options: ConfirmationOptions = {}) => {
    if (pending.current) return Promise.resolve(null);
    setValue('');
    setRequest({ message, input, ...options });
    return new Promise<string | null>(resolve => { pending.current = resolve; });
  }, []);
  const confirm = useCallback(async (message: string, options?: ConfirmationOptions) =>
    (await ask(message, false, options)) !== null, [ask]);
  const prompt = useCallback((message: string, options?: ConfirmationOptions) => ask(message, true, options), [ask]);

  function finish(result: string | null) {
    const resolve = pending.current;
    pending.current = null;
    setRequest(null);
    resolve?.(result);
  }

  const confirmationDialog = request && <DetailModal title={request.title ?? 'Xác nhận thao tác'}
    onClose={() => finish(null)} panelClassName="record-modal-short">
    <form className="space-y-4" onSubmit={event => { event.preventDefault(); if (!request.input || value.trim()) finish(request.input ? value.trim() : ''); }}>
      {request.input ? <label className="block space-y-1.5"><span>{request.message}</span>
        <textarea required autoFocus rows={3} value={value} onChange={event => setValue(event.target.value)} className="w-full border border-slate-300 bg-white px-3 py-2" />
      </label> : <p>{request.message}</p>}
      <div className="flex justify-end gap-3">
        <button type="button" onClick={() => finish(null)} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-700 hover:bg-slate-50">Hủy</button>
        <button type="submit" disabled={request.input && !value.trim()} className={`rounded-lg px-4 py-2 text-white disabled:opacity-50 ${request.danger ? 'bg-rose-700 hover:bg-rose-800' : 'bg-primary hover:bg-primary-pressed'}`}>{request.confirmLabel ?? 'Xác nhận'}</button>
      </div>
    </form>
  </DetailModal>;
  return { confirm, prompt, confirmationDialog };
}
