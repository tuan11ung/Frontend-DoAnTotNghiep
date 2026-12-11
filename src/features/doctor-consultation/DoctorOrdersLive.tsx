'use client';
import { handleClinicalTextKeyDown } from './clinical-text-shortcuts';
import {RequiredMark} from '@/src/shared/components/RequiredMark';
import { watchExamQueue } from '@/src/shared/lib/exam-queue-events';
import { CareCostBreakdown } from '@/src/shared/components/CareCostBreakdown';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { EncounterDraftNotice } from './components/EncounterDraftNotice';
import { clearEncounterDraft, useEncounterDraft } from '@/src/shared/lib/encounter-draft';
import { consultationApi, type ClinicalServiceCategory } from './api/consultation-api';
import { CarePaymentBadge } from '@/src/shared/components/CarePaymentBadge';
import type { OrderedService, TechnicianMedicalService, TechnicianOrderDetail } from '@/src/features/technician-queue/technician-api.types';
import { clinicalField } from './components/clinical-ui';
import { ClinicalResultReport } from './components/ClinicalResultReport';
import { ToastMessage } from '@/src/shared/components/ToastMessage';
import { ScrollableTable } from '@/src/shared/components/ScrollableTable';
import { AdminListFilter } from '@/src/shared/components/admin-table/AdminListFilter';
import { MoreHorizontal } from 'lucide-react';
import { ClinicalServicePicker } from './components/ClinicalServicePicker';

interface PendingOrder { serviceId: number; serviceCode?: string; serviceName: string; clinicalNote: string }

const stitchCard = 'space-y-5 rounded-lg border border-slate-300 bg-white p-5 shadow-card sm:p-6';
const stitchTitle = 'relative inline-block pb-2 text-lg font-bold text-ink after:absolute after:bottom-0 after:left-0 after:h-[3px] after:w-16 after:rounded-full after:bg-danger/80 after:content-[\'\']';
const stitchPrimaryButton = 'ml-auto inline-flex shrink-0 items-center justify-center rounded-lg bg-navy px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50';

export function DoctorOrdersLive({ encounterId, editable, patientId }: { encounterId: number; editable: boolean; patientId?: number }) {
  const categoryFilterId = useId();
  const [orders, setOrders] = useState<OrderedService[] | null>(null);
  const [categories, setCategories] = useState<ClinicalServiceCategory[]>([]);
  const [categoryId, setCategoryId] = useState('');
  const [categoryError, setCategoryError] = useState('');
  const [catalogueRevision, setCatalogueRevision] = useState(0);
  const batchIdentity = useRef<{signature:string;key:string}|null>(null);
  const [openRowMenu, setOpenRowMenu] = useState<number | null>(null);
  const [basket,setBasket] = useState<PendingOrder[]>([]);
  // Retain an unfinished single-service selection from drafts made before the picker was introduced.
  const [serviceId, setServiceId] = useState(''); const [note, setNote] = useState(''); const [result, setResult] = useState<TechnicianOrderDetail | null>(null);
  const [error, setError] = useState(''); const [liveError, setLiveError] = useState(''); const [busy, setBusy] = useState(false); const [revision, setRevision] = useState(0); const lock = useRef(false); const mutation = useRef(0);
  const draftState = useEncounterDraft(encounterId, 'orders', 'v2', { serviceId, note, basket }, value => {
    if (typeof value.serviceId !== 'string' || (value.serviceId && !/^[1-9][0-9]*$/.test(value.serviceId)) || typeof value.note !== 'string' || value.note.length > 500) return false;
    if (value.basket != null && (!Array.isArray(value.basket) || !value.basket.every(item => item && typeof item === 'object' && Number.isSafeInteger(item.serviceId) && item.serviceId > 0 && typeof item.serviceName === 'string' && typeof item.clinicalNote === 'string' && item.clinicalNote.length <= 500))) return false;
    setBasket((value.basket ?? []) as PendingOrder[]); setServiceId(value.serviceId); setNote(value.note); return true;
  }, editable && !!(serviceId || note || basket.length));
  useEffect(() => {
    const controller = new AbortController();
    let running = false;
    async function load() {
      if (running || lock.current || document.hidden) return;
      running = true; const version = mutation.current;
      try {
        const items = await consultationApi.orders(encounterId, controller.signal, editable ? undefined : patientId);
        if (!controller.signal.aborted && version === mutation.current) { setOrders(items); setLiveError(''); }
      } catch (e) { if (!controller.signal.aborted) setLiveError(e instanceof Error ? e.message : 'Không thể tải chỉ định.'); throw e; }
      finally { running = false; }
    }
    const stop = watchExamQueue({ kind: 'cls' }, () => load(), setLiveError);
    return () => { controller.abort(); stop(); };
  }, [encounterId, revision, editable, patientId]);
  useEffect(() => {
    if (!editable) return;
    const controller = new AbortController();
    consultationApi.serviceCategories(controller.signal)
      .then(items => { if (!controller.signal.aborted) { setCategories(items); setCategoryError(''); } })
      .catch(e => { if (!controller.signal.aborted) setCategoryError(e instanceof Error ? e.message : 'Không thể tải nhóm dịch vụ.'); });
    return () => controller.abort();
  }, [editable, catalogueRevision]);
  function addService(service: TechnicianMedicalService) {
    if (busy || lock.current || draftState.hasConflict) return;
    setBasket(items => items.length + (serviceId ? 1 : 0) >= 100 || items.some(item => item.serviceId === service.id)
      || Number(serviceId) === service.id ? items : [...items, { serviceId: service.id, serviceCode: service.code, serviceName: service.name, clinicalNote: '' }]);
  }
  async function run(action: () => Promise<void>) {
    if (lock.current) return; lock.current = true; mutation.current++; setBusy(true); setError('');
    try { await action(); } catch (e) { setError(e instanceof Error ? e.message : 'Không thể xử lý chỉ định.'); }
    finally { lock.current = false; setBusy(false); setRevision(value => value + 1); }
  }
  function create(event: FormEvent) {
    event.preventDefault();
    if (draftState.hasConflict) { setError('Vui lòng phục hồi hoặc bỏ nháp cũ trước khi gửi chỉ định.'); return; }
    const services = [...basket, ...(serviceId ? [{serviceId:Number(serviceId),serviceName:`Dịch vụ #${serviceId}`,clinicalNote:note.trim()}] : [])];
    if (!services.length) { setError('Vui lòng chọn dịch vụ cần chỉ định.'); return; }
    if (services.length > 100) { setError('Mỗi đợt chỉ định tối đa 100 dịch vụ.'); return; }
    const payload = services.map(({serviceId,clinicalNote})=>({serviceId,clinicalNote}));
    const signature = JSON.stringify(payload);
    if (batchIdentity.current?.signature !== signature) batchIdentity.current = {signature,key:crypto.randomUUID()};
    const requestId = batchIdentity.current.key;
    void run(async () => { await consultationApi.createOrders(encounterId, payload, requestId); batchIdentity.current=null; setBasket([]); clearEncounterDraft(encounterId, 'orders'); setNote(''); setServiceId(''); setRevision(v => v + 1); });
  }
  return <div className="space-y-6">
    <EncounterDraftNotice state={draftState} onChoice={() => setError('')} />
    <ToastMessage message={liveError} tone="warning" durationMs={6000} />
    <ToastMessage message={error} tone="error" durationMs={6000} onDismiss={() => setError('')} />
    {editable && <section aria-label="Chỉ định cận lâm sàng" className={stitchCard}>
      <div className="space-y-1">
        <h2 className={stitchTitle}>Chỉ định dịch vụ</h2>
      </div>
      <form onSubmit={create} className="space-y-5">
        <fieldset disabled={busy || draftState.hasConflict} className="space-y-5">
          <div className="grid items-stretch gap-6 lg:grid-cols-12">
            <div className="min-w-0 space-y-2 lg:col-span-6">
              <ClinicalServicePicker key={categoryId} categoryId={categoryId}
                selectedIds={[...basket.map(item => item.serviceId), ...(serviceId ? [Number(serviceId)] : [])]}
                disabled={busy || draftState.hasConflict} onSelect={addService}
                filter={<AdminListFilter stackedLabel floatingResults label="Nhóm dịch vụ" value={categoryId} allValue=""
                  options={[{ value: '', label: 'Tất cả nhóm dịch vụ' }, ...categories.map(category => ({ value: String(category.id), label: category.name }))]}
                  disabled={busy} onChange={setCategoryId} />} />
              {categoryError && <p role="alert" className="text-sm text-amber-800">{categoryError} Bạn vẫn có thể tìm theo tên hoặc mã dịch vụ.{' '}
                <button type="button" disabled={busy} className="font-bold underline" onClick={() => setCatalogueRevision(value => value + 1)}>Tải lại nhóm</button></p>}
            </div>
            <div className="flex min-w-0 flex-col gap-2 lg:col-span-6">
              <div className="flex h-5 items-center gap-2">
                <h3 className="text-sm font-semibold leading-5 text-ink">Dịch vụ đã chọn</h3>
                <span aria-label={`${basket.length + (serviceId ? 1 : 0)} dịch vụ`} className="inline-flex min-w-5 items-center justify-center rounded-full border border-tint-border bg-tint px-1.5 text-xs font-semibold leading-5 tabular-nums text-primary">{basket.length + (serviceId ? 1 : 0)}</span>
              </div>
              {(serviceId || note) && <div className="space-y-2 rounded-lg border border-amber-200 bg-amber-50 p-3">
                {serviceId && <p className="text-sm font-semibold text-ink">Dịch vụ #{serviceId}</p>}
                <label className="block text-xs font-semibold text-ink-muted">Ghi chú chỉ định<textarea onKeyDown={handleClinicalTextKeyDown} className={clinicalField} maxLength={500} rows={2} value={note} onChange={event => setNote(event.target.value)} /></label>
                <button type="button" className="text-sm font-semibold text-rose-700" onClick={() => { setServiceId(''); setNote(''); }}>Bỏ nội dung đang chọn</button>
              </div>}
              {basket.length > 0 ? <ScrollableTable label="Dịch vụ chuẩn bị chỉ định" maxHeight="23.4rem" stickyHeader={false} className="rounded-lg border border-slate-200 px-4 py-1"><ul aria-label="Dịch vụ chuẩn bị chỉ định" className="divide-y divide-slate-200">
                {basket.map((item,index) => <li className="space-y-2 py-3" key={`${item.serviceId}:${index}`}>
                  <div className="flex items-start justify-between gap-3"><div className="flex min-w-0 flex-wrap items-baseline gap-2">{item.serviceCode && <span className="shrink-0 text-sm font-semibold tabular-nums text-primary">{item.serviceCode}</span>}<span className="min-w-0 text-sm font-semibold text-ink">{item.serviceName}</span></div>
                    <div className="relative shrink-0" onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpenRowMenu(null); }}>
                      <button type="button" aria-label={`Thao tác dịch vụ ${item.serviceName}`} aria-haspopup="menu" aria-expanded={openRowMenu === index}
                        className="rounded-lg p-1.5 text-ink-muted hover:bg-tint hover:text-ink focus-visible:outline-2 focus-visible:outline-primary"
                        onClick={() => setOpenRowMenu(current => current === index ? null : index)}><MoreHorizontal aria-hidden="true" className="size-4"/></button>
                      {openRowMenu === index && <div role="menu" className="absolute right-0 z-20 mt-1 w-40 rounded-lg border border-slate-200 bg-white py-1 shadow-md">
                        <button type="button" role="menuitem" className="w-full px-3 py-2 text-left text-sm font-semibold text-rose-700 hover:bg-rose-50"
                          onClick={() => { setOpenRowMenu(null); setBasket(items => items.filter((_,i) => i !== index)); }}>Bỏ dịch vụ</button>
                      </div>}
                    </div></div>
                  <textarea onKeyDown={handleClinicalTextKeyDown} aria-label={`Ghi chú cho ${item.serviceName}`} rows={2} maxLength={500}
                    placeholder="Lý do chỉ định hoặc lưu ý cho kỹ thuật viên (nếu có)" value={item.clinicalNote}
                    onChange={event => setBasket(items => items.map((row,i) => i === index ? { ...row, clinicalNote: event.target.value } : row))}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-ink placeholder:text-ink-muted outline-none focus-visible:outline-2 focus-visible:outline-primary disabled:bg-slate-100"/>
                </li>)}
              </ul></ScrollableTable> : !serviceId && <p className="flex min-h-32 flex-1 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm text-ink-muted">Chưa chọn dịch vụ. Tìm theo tên hoặc mã ở ô bên trái để thêm vào đợt.</p>}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 pt-4">
            <button data-clinical-save type="submit" disabled={!serviceId && !basket.length} className={stitchPrimaryButton}>{busy ? 'Đang lưu…' : `Lưu chỉ định${basket.length || serviceId ? ` (${basket.length + (serviceId ? 1 : 0)})` : ''}`}</button>
          </div>
        </fieldset>
      </form>
    </section>}
    <section aria-label="Kết quả dịch vụ" className={stitchCard}>
      <div className="flex items-center justify-between gap-3">
        <h2 className={stitchTitle}>Kết quả dịch vụ</h2>
      </div>
      {orders === null && !error && <p role="status" className="text-sm text-ink-muted">Đang tải chỉ định…</p>}
      {orders?.length === 0 && <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-center text-sm text-ink-muted">Chưa có chỉ định CLS.</p>}
      <ul className="divide-y divide-slate-200">{orders?.map(order => <li key={order.id} className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2"><span className="text-base font-semibold text-ink">{order.serviceName}</span><CarePaymentBadge status={order.paymentStatus}/></div>
          <p className="text-sm font-semibold text-primary">{order.roomName ?? (order.paymentStatus === 'UNPAID' ? 'Thanh toán trước khi phân phòng' : 'Đang chờ phân phòng')}{order.roomLocation && ` · ${order.roomLocation}`}</p>
          {order.insuranceDiscountPercent === 80 && <CareCostBreakdown cost={{ ...order, price: order.detailedPrice }} />}
          {order.invoiceCode && <p className="text-xs text-ink-muted">Phiếu thu {order.invoiceCode}</p>}
          <p className="text-sm text-ink-muted">{order.statusLabel} {order.clinicalNote && `· ${order.clinicalNote}`}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">{order.status !== 'CANCELLED' && <button type="button" disabled={busy} className="rounded-lg border border-tint-border bg-tint px-3.5 py-2 text-sm font-semibold text-primary hover:bg-tint-border disabled:opacity-50" onClick={() => void run(async () => setResult(await consultationApi.order(order.id)))}>Xem kết quả</button>}{editable && order.status === 'ORDERED' && <button type="button" disabled={busy || order.paymentStatus === 'PAID' && order.detailedPrice > 0} title={order.paymentStatus === 'PAID' && order.detailedPrice > 0 ? 'Dịch vụ đã thanh toán, cần xử lý hoàn tiền tại quầy trước khi hủy.' : undefined} className="rounded-lg px-3 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50" onClick={() => void run(async () => { await consultationApi.cancelOrder(order.id); setResult(null); setRevision(v => v + 1); })}>Hủy chỉ định</button>}</div>
      </li>)}</ul>
      {result && <ClinicalResultReport detail={result} />}
    </section>
  </div>;
}
