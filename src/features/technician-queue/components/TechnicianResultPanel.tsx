'use client';
import { ToastMessage } from '@/src/shared/components/ToastMessage';

import { useEffect, useRef, useState } from 'react';
import { Check, CheckCircle2, FileImage, LoaderCircle, Play, Save, Upload } from 'lucide-react';
import { formatDisplayDate, formatDisplayDateTime } from '@/src/shared/utils/date-format';
import { technicianApi, TechnicianApiError } from '../api/technician-api';
import { technicianErrorMessage } from '../hooks/use-technician-queue';
import type { TechnicianOrderDetail } from '../technician-api.types';
import { buildTechnicianResult, createTechnicianDraft, technicianUploadLimit, TechnicianUploadSizeError, validateTechnicianUpload, CLS_RESULT_FILE_ACCEPT, CLS_RESULT_FILE_LIMITS } from '../technician-result';
import { ClinicalMediaPreview } from '@/src/shared/components/ClinicalMediaPreview';

const buttonBase = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50';
const buttonClass = `${buttonBase} border-slate-300 bg-white text-navy hover:bg-tint`;
const primaryButtonClass = `${buttonBase} border-navy bg-navy text-white hover:bg-primary-pressed`;
const inputClass = 'w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal leading-6 text-ink placeholder:text-ink-muted outline-none focus-visible:outline-2 focus-visible:outline-primary read-only:bg-slate-50 disabled:bg-slate-50';
const readOnlyBlock = 'mt-1.5 min-h-20 whitespace-pre-line break-words rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 text-ink';

export function TechnicianResultPanel({ initialDetail, onClose, onChanged, onReload, onDirtyChange }: { initialDetail: TechnicianOrderDetail; onClose: () => void; onChanged: () => void; onReload: () => void; onDirtyChange?: (dirty: boolean) => void }) {
  const [detail, setDetail] = useState(initialDetail);
  const [draft, setDraft] = useState(() => createTechnicianDraft(initialDetail));
  const [savedSignature, setSavedSignature] = useState(() => JSON.stringify(createTechnicianDraft(initialDetail)));
  const [pending, setPending] = useState<'finish' | 'start' | 'save' | 'complete' | 'upload' | 'replace' | 'delete' | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [uploadWarning, setUploadWarning] = useState<{ message: string; attempt: number } | null>(null);
  const pendingRef = useRef(false);
  const controllerRef = useRef<AbortController | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const replaceTarget = useRef<number | null>(null);
  const signature = JSON.stringify(draft);
  const dirty = signature !== savedSignature;
  const editable = (!detail.order.paymentStatus || detail.order.paymentStatus === 'PAID') && (detail.order.status === 'IN_PROGRESS' || detail.order.status === 'WAITING_RESULT');
  useEffect(() => { onDirtyChange?.(dirty); }, [dirty, onDirtyChange]);
  const readOnly = detail.order.status === 'COMPLETED' || detail.order.status === 'CANCELLED';

  useEffect(() => {
    const controller = new AbortController();
    controllerRef.current = controller;
    return () => controller.abort();
  }, []);
  useEffect(() => {
    if (!dirty) return;
    const beforeUnload = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', beforeUnload);
    return () => window.removeEventListener('beforeunload', beforeUnload);
  }, [dirty]);

  function leave(action: () => void) {
    if (pendingRef.current) return;
    if (dirty && !window.confirm('Kết quả chưa được lưu. Bạn có muốn bỏ các thay đổi này?')) return;
    action();
  }

  async function runAction(action: NonNullable<typeof pending>, file?: File, mediaId?: number) {
    if (pendingRef.current) return;
    pendingRef.current = true;
    setPending(action);
    setError('');
    setNotice('');
    const signal = controllerRef.current?.signal;
    try {
      if ((action === 'upload' || action === 'replace') && file) validateTechnicianUpload(file);
      setUploadWarning(null);
      if (action === 'finish') {
        const order = await technicianApi.finishPerformance(detail.order.id, signal);
        if (signal?.aborted) return;
        setDetail(current => ({ ...current, order }));
        setNotice('Đã hoàn tất thực hiện. Có thể nhập và công bố kết quả sau.');
      } else if (action === 'start') {
        const order = await technicianApi.start(detail.order.id, signal);
        if (signal?.aborted) return;
        setDetail(current => ({ ...current, order }));
        setNotice('Đã tiếp nhận chỉ định. Bạn có thể nhập kết quả.');
      } else if (action === 'delete' && mediaId != null) {
        await technicianApi.deleteMedia(detail.order.id, mediaId, signal);
        if (signal?.aborted) return;
        setDetail(current => ({ ...current, media: current.media.filter(item => item.id !== mediaId) }));
        setNotice('Đã gỡ tệp kết quả và yêu cầu xóa tệp khỏi kho lưu trữ.');
      } else if (action === 'replace' && file && mediaId != null) {
        const replacement = await technicianApi.replaceMedia(detail.order.id, mediaId, file, signal);
        if (signal?.aborted) return;
        setDetail(current => ({ ...current, media: current.media.map(item => item.id === mediaId ? replacement : item) }));
        setNotice('Đã thay tệp kết quả và yêu cầu xóa tệp cũ khỏi kho lưu trữ.');
      } else if (action === 'upload' && file) {
        const media = await technicianApi.uploadResult(detail.order.id, file, signal);
        if (signal?.aborted) return;
        setDetail(current => ({ ...current, media: [...current.media, media] }));
        setNotice('Đã tải tệp kết quả thành công.');
      } else if (action === 'save' || action === 'complete') {
        const body = buildTechnicianResult(detail, draft);
        const saved = await technicianApi.saveResult(body, signal);
        if (signal?.aborted) return;
        setDetail(saved);
        setSavedSignature(signature);
        if (action === 'complete') {
          const completed = await technicianApi.complete(detail.order.id, signal);
          if (signal?.aborted) return;
          setDetail(completed);
          setNotice('Đã hoàn tất dịch vụ. Kết quả đã được gửi về lượt khám.');
        } else setNotice('Đã lưu kết quả thành công.');
      }
      onChanged();
    } catch (actionError) {
      if (!signal?.aborted) {
        if (file && (action === 'upload' || action === 'replace') && (
          actionError instanceof TechnicianUploadSizeError ||
          actionError instanceof TechnicianApiError && (actionError.status === 413 || actionError.code === 'PARACLINICAL_MEDIA_TOO_LARGE')
        )) {
          const message = actionError instanceof TechnicianUploadSizeError ? actionError.message
            : actionError.status === 413 ? 'Máy chủ từ chối vì dung lượng tải lên. Vui lòng chọn tệp nhỏ hơn hoặc thử lại sau.'
            : `Tệp vượt quá giới hạn ${technicianUploadLimit(file)} MB. Vui lòng chọn tệp nhỏ hơn.`;
          setUploadWarning(previous => ({ message, attempt: (previous?.attempt ?? 0) + 1 }));
        } else {
          setError(technicianErrorMessage(actionError));
          onChanged();
        }
      }
    } finally {
      pendingRef.current = false;
      if (!signal?.aborted) setPending(null);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  const paymentBlocked = Boolean(detail.order.paymentStatus && detail.order.paymentStatus !== 'PAID');
  let footerText = '';
  if (pending) {
    footerText = 'Đang xử lý yêu cầu…';
  } else if (dirty) {
    footerText = 'Có thay đổi chưa lưu';
  } else if (detail.order.status === 'COMPLETED') {
    footerText = 'Kết quả đã hoàn tất và khóa chỉnh sửa.';
  }

  return <div className="space-y-5">
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
      <h2 className="relative inline-block min-w-0 pb-2 text-lg font-bold text-ink text-balance after:absolute after:bottom-0 after:left-0 after:h-[3px] after:w-16 after:rounded-full after:bg-danger/80 after:content-['']">{detail.order.serviceName}</h2>
    </div>

    <section aria-label="Thông tin chỉ định" className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
      <dl className="grid gap-4 sm:grid-cols-3">
        <div><dt className="text-xs font-semibold text-ink-muted">Mã chỉ định</dt><dd className="mt-0.5 text-sm font-bold text-ink tabular-nums">#{detail.order.id} · {detail.order.serviceCode}</dd></div>
        <div><dt className="text-xs font-semibold text-ink-muted">Bệnh nhân</dt><dd className="mt-0.5 text-sm text-ink tabular-nums">{detail.order.patientFullName} · {formatDisplayDate(detail.order.patientDob)}</dd></div>
        <div><dt className="text-xs font-semibold text-ink-muted">Thời gian chỉ định</dt><dd className="mt-0.5 text-sm text-ink tabular-nums">{formatDisplayDateTime(detail.order.orderedDate)}</dd></div>
      </dl>
      {detail.order.clinicalNote && <p className="border-t border-slate-200 pt-3 text-sm text-ink"><strong>Lưu ý bác sĩ: </strong>{detail.order.clinicalNote}</p>}
      {readOnly && <p className="flex items-center gap-2 border-t border-slate-200 pt-3 text-xs font-semibold text-ink-muted tabular-nums">
        {detail.order.status === 'COMPLETED' && <CheckCircle2 aria-hidden="true" className="size-4 shrink-0 text-emerald-700" />}
        {detail.order.status === 'COMPLETED' ? `Đã hoàn tất lúc ${formatDisplayDateTime(detail.order.completedDate)} · Kết quả chỉ được xem.` : 'Chỉ định đã hủy. Kết quả chỉ được xem.'}
      </p>}
    </section>

    {error && <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm leading-6 text-rose-800" role="alert">{error}<button className="ml-2 rounded-lg px-2 py-1 font-bold underline focus-visible:outline-2 focus-visible:outline-rose-600" disabled={Boolean(pending)} onClick={() => leave(onReload)} type="button">Tải lại chỉ định</button></div>}
    <ToastMessage message={notice} onDismiss={() => setNotice('')} />
    {uploadWarning && <ToastMessage key={uploadWarning.attempt} message={uploadWarning.message} tone="warning" onDismiss={() => setUploadWarning(null)} />}
    {paymentBlocked && <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">Chỉ được thực hiện sau khi đợt CLS đã thanh toán.</p>}
    {detail.order.status === 'ORDERED' && <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-800">Bấm <strong>Tiếp nhận chỉ định</strong> để bắt đầu thực hiện và nhập kết quả.</p>}

    <section aria-labelledby="technician-media-title" className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-ink" id="technician-media-title">Tệp kết quả CLS</h3>
        <p id="technician-media-limits" className="text-xs text-ink-muted">{CLS_RESULT_FILE_LIMITS}</p>
      </div>
      {detail.media.length > 0 ? <ul className="mt-3 space-y-2">{detail.media.map(media => <li key={media.id} className="space-y-2"><ClinicalMediaPreview media={media} />{editable && <div className="flex gap-4 px-3 text-xs font-bold"><button type="button" disabled={Boolean(pending)} className="text-primary" onClick={() => { replaceTarget.current = media.id; fileRef.current?.click(); }}>Thay tệp</button><button type="button" disabled={Boolean(pending)} className="text-rose-700" onClick={() => { if (window.confirm('Xóa tệp kết quả này khỏi chỉ định và kho lưu trữ?')) void runAction('delete', undefined, media.id); }}>Xóa tệp</button></div>}</li>)}</ul> : <div className="space-y-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center">
        <span aria-hidden="true" className="mx-auto grid size-10 place-items-center rounded-full bg-tint text-primary"><FileImage className="size-5" /></span>
        <p className="text-sm text-ink-muted">Chưa có tệp kết quả đính kèm.</p>
      </div>}
      {editable && <div><input accept={CLS_RESULT_FILE_ACCEPT} aria-describedby="technician-media-limits" className="sr-only" disabled={Boolean(pending)} id="technician-media" onChange={event => { const file = event.target.files?.[0]; const target = replaceTarget.current; replaceTarget.current = null; if (file) void runAction(target == null ? 'upload' : 'replace', file, target ?? undefined); }} ref={fileRef} type="file" /><button className={buttonClass} disabled={Boolean(pending)} onClick={() => { replaceTarget.current = null; fileRef.current?.click(); }} type="button"><Upload aria-hidden="true" className="h-4 w-4" />{pending === 'upload' ? 'Đang tải tệp…' : 'Tải ảnh / PDF'}</button></div>}
    </section>

    {readOnly ? <div className="space-y-4">
      <div><h3 className="text-sm font-semibold text-ink">Mô tả / Nhận xét</h3><p className={readOnlyBlock}>{draft.findings || '-'}</p></div>
      <div><h3 className="text-sm font-semibold text-ink">Kết luận</h3><p className={readOnlyBlock}>{draft.conclusion || '-'}</p></div>
    </div> : <fieldset className="space-y-4 disabled:opacity-75" disabled={Boolean(pending) || !editable}>
      <legend className="sr-only">Nội dung kết quả CLS</legend>
      <label className="block text-sm font-semibold text-ink" htmlFor="technician-findings">Mô tả / Nhận xét<textarea className={`${inputClass} mt-1.5 block`} id="technician-findings" name="findings" onChange={event => setDraft(current => ({ ...current, findings: event.target.value }))} placeholder="Nhập mô tả hoặc nhận xét kết quả…" rows={4} value={draft.findings} /></label>
      <label className="block text-sm font-semibold text-ink" htmlFor="technician-conclusion">Kết luận<textarea className={`${inputClass} mt-1.5 block`} id="technician-conclusion" name="conclusion" onChange={event => setDraft(current => ({ ...current, conclusion: event.target.value }))} placeholder="Nhập kết luận chuyên môn…" rows={3} value={draft.conclusion} /></label>
    </fieldset>}
      {readOnly && detail.values.length > 0 && <section aria-label="Kết quả xét nghiệm đã lưu" className="space-y-2">{detail.values.map(value => <div className="flex flex-wrap justify-between gap-2 rounded-lg border border-slate-200 p-3 text-xs" key={value.id}><span className="font-semibold text-slate-700">{value.parameterName}</span><span className={value.isAbnormal ? 'font-bold text-rose-700' : 'text-slate-600'}>{[value.value, value.valueText].filter(item => item !== null && item !== '').join(' · ')} {value.unit}</span></div>)}</section>}

    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
      <span aria-live="polite" className="text-xs text-ink-muted">{footerText}</span>
      <div className="flex flex-wrap gap-2"><button className={buttonClass} disabled={Boolean(pending)} onClick={() => leave(onClose)} type="button">Đóng</button>{detail.order.status === 'ORDERED' && <button className={primaryButtonClass} disabled={Boolean(pending) || Boolean(detail.order.paymentStatus && detail.order.paymentStatus !== 'PAID')} onClick={() => void runAction('start')} type="button">{pending ? <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" /> : <Play aria-hidden="true" className="h-4 w-4" />}Tiếp nhận chỉ định</button>}{detail.order.status === 'IN_PROGRESS' && <button className={buttonClass} disabled={Boolean(pending) || Boolean(detail.order.paymentStatus && detail.order.paymentStatus !== 'PAID')} onClick={() => void runAction('finish')} type="button">Hoàn tất thực hiện</button>}{editable && <><button className={buttonClass} disabled={Boolean(pending)} onClick={() => void runAction('save')} type="button"><Save aria-hidden="true" className="h-4 w-4" />Lưu kết quả</button><button className={primaryButtonClass} disabled={Boolean(pending)} onClick={() => void runAction('complete')} type="button">{pending === 'complete' ? <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" /> : <Check aria-hidden="true" className="h-4 w-4" />}Công bố kết quả</button></>}</div>
    </div>
  </div>;
}
