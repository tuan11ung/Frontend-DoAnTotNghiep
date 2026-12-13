'use client';
import { handleClinicalTextKeyDown } from './clinical-text-shortcuts';
import { MoreHorizontal, Search, X } from 'lucide-react';
import { ToastMessage } from '@/src/shared/components/ToastMessage';
import { MedicineSearchResults, type MedicineSearchItem, type MedicineSearchCursorResponse } from './components/MedicineSearchResults';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ClinicalApiError, clinicalRequest } from '@/src/shared/lib/clinical-api';
import { getStoredAuthSession } from '@/src/features/auth/auth-storage';
import { LiveAllergyAlert } from './components/LiveAllergyAlert';
import { checkMedicineAllergy, resolvePrescriptionMedicine, type PrescriptionMedicineLookup } from './prescription-allergy';
import type { ClinicalAllergy, PrescriptionDraft } from './api/consultation-api';
import { clinicalCard, clinicalField } from './components/clinical-ui';
import { MedicineEditorModal, type PrescriptionItem } from './components/MedicineEditorModal';

type Item = PrescriptionItem;
interface Prescription { id: number; note?: string; prescriptedDate: string; medicines: { id: number; hospitalMedicineId: number; medicineName: string; strength?: string; route?: string | null; quantity: number; dosage: string; usageInstruction?: string; durationDays?: number }[] }

export function clearPrescriptionDraft(encounterId: number) {
  const session = getStoredAuthSession();
  if (!session || typeof window === 'undefined') return;
  try { sessionStorage.removeItem(`medconnect.rx-draft:${session.hospitalId}:${session.staffId}:${encounterId}`); }
  catch { /* The clinical workspace must still close when browser storage is unavailable. */ }
}

export function DoctorPrescriptionLive({ encounterId, patientName, editable, disabled = false, allergies, onDraftChange, note, setNote }: { note: string; setNote: (value: string) => void; allergies: ClinicalAllergy[]; encounterId: number; patientName: string; editable: boolean; disabled?: boolean; onDraftChange?: (draft: PrescriptionDraft | undefined, ready: boolean, medicines: PrescriptionMedicineLookup[], blockReason: string) => void }) {
  const [saved, setSaved] = useState<Prescription | null>(null); const [loaded, setLoaded] = useState(false);
  const [catalogue, setCatalogue] = useState<MedicineSearchCursorResponse | null>(null); const [keyword, setKeyword] = useState(''); const [query, setQuery] = useState(''); const [afterId, setAfterId] = useState<number | null>(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [searchRevision, setSearchRevision] = useState(0);
  const [searchGeneration, setSearchGeneration] = useState(0);
  const searchTerm = keyword.trim();
  const searchPending = searchTerm !== query;
  const [items, setItems] = useState<Item[]>([]);
  const [openItemMenu, setOpenItemMenu] = useState<number | null>(null);
  const [editor, setEditor] = useState<{ item: Item; editing: boolean } | null>(null);
  const editorOpener = useRef<HTMLElement | null>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const [restored, setRestored] = useState(false);
  const [verifiedMedicines, setVerifiedMedicines] = useState<Record<number, MedicineSearchItem | null>>({});
  const [checkRevision, setCheckRevision] = useState(0);
  const lookupKey = JSON.stringify(items.map(({ hospitalMedicineId, medicineName }) => ({ hospitalMedicineId, medicineName })));
  const lookups = useMemo<PrescriptionMedicineLookup[]>(() => JSON.parse(lookupKey), [lookupKey]);
  const uncheckedKey = JSON.stringify(lookups.filter(i => verifiedMedicines[i.hospitalMedicineId] === undefined));
  useEffect(() => {
    if (!editable || !loaded || !restored) return;
    const pending: PrescriptionMedicineLookup[] = JSON.parse(uncheckedKey);
    if (!pending.length) return;
    const controller = new AbortController();
    void Promise.all(pending.map(async item => {
      try { return [item.hospitalMedicineId, await resolvePrescriptionMedicine(item, controller.signal)] as const; }
      catch { return [item.hospitalMedicineId, null] as const; }
    })).then(entries => {
      if (!controller.signal.aborted) setVerifiedMedicines(current => ({ ...current, ...Object.fromEntries(entries) }));
    });
    return () => controller.abort();
  }, [uncheckedKey, editable, loaded, restored, checkRevision]);
  const allergyProblems = useMemo(() => Object.fromEntries(lookups.map(i => [i.hospitalMedicineId, checkMedicineAllergy(verifiedMedicines[i.hospitalMedicineId], allergies)])), [lookups, verifiedMedicines, allergies]);
  const allergyBlocked = Object.values(allergyProblems).some(reasons => reasons.length > 0);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const hadLocalDraft = useRef(false);
  const deleteLock = useRef(false);
  const blocked = disabled || deleting;
  const [storageError, setStorageError] = useState('');
  const session = getStoredAuthSession();
  const draftKey = `medconnect.rx-draft:${session?.hospitalId}:${session?.staffId}:${encounterId}`;
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
    if (!active) return;
    try {
      const raw = sessionStorage.getItem(draftKey);
      if (raw && editable) {
        const data = JSON.parse(raw);
        if (!Array.isArray(data.items) || data.items.length > 100 || typeof data.note !== 'string'
            || data.items.some((i: Item) => !Number.isSafeInteger(i.hospitalMedicineId) || typeof i.medicineName !== 'string' || typeof i.dosage !== 'string' || typeof i.usageInstruction !== 'string')) throw new Error();
        hadLocalDraft.current = true; setItems(data.items); setNote(data.note);
      }
    } catch { setStorageError('Không thể khôi phục bản nháp đơn thuốc. Vui lòng kiểm tra lại các thuốc trước khi hoàn tất.'); }
    setRestored(true);
    });
    return () => { active = false; };
  }, [draftKey, editable]);
  useEffect(() => {
    if (!restored) return;
    try {
      if (!editable || (!items.length && !note && !saved)) sessionStorage.removeItem(draftKey);
      else sessionStorage.setItem(draftKey, JSON.stringify({ items, note }));
    } catch { queueMicrotask(() => setStorageError('Trình duyệt không lưu được nháp khi tải lại trang. Hãy giữ màn khám này mở đến khi hoàn tất.')); }
  }, [draftKey, editable, restored, saved, items, note]);
  const invalidDraft = items.length > 100 || note.length > 500 || items.some(i =>
    !Number.isSafeInteger(i.quantity) || i.quantity < 1 || i.quantity > 2147483647 ||
    !Number.isSafeInteger(i.durationDays) || i.durationDays < 1 || i.durationDays > 2147483647 ||
    !i.dosage.trim() || i.dosage.length > 255 || i.usageInstruction.length > 300);
  const draft = useMemo<PrescriptionDraft | undefined>(() => !items.length && !note.trim() && !saved ? undefined : ({ note: note.trim(), medicines: items.map(i => ({ hospitalMedicineId: i.hospitalMedicineId, quantity: i.quantity, dosage: i.dosage.trim(), usageInstruction: i.usageInstruction.trim(), durationDays: i.durationDays })) }), [items, note, saved]);
  // Lý do đơn thuốc chưa cho hoàn tất khám; chuỗi rỗng nghĩa là đã sẵn sàng.
  let blockReason = '';
  if (error) {
    blockReason = 'Đơn thuốc báo lỗi: ' + error;
  } else if (!loaded || !restored) {
    blockReason = 'Đơn thuốc chưa tải xong.';
  } else if (editor) {
    blockReason = 'Đang mở khung sửa thuốc, hãy lưu hoặc đóng khung đó.';
  } else if (invalidDraft) {
    blockReason = 'Đơn thuốc còn thiếu hoặc sai liều dùng, số lượng, số ngày hoặc lời dặn.';
  } else if (allergyBlocked) {
    blockReason = 'Có thuốc xung đột dị ứng hoặc chưa kiểm tra được thành phần.';
  }
  useEffect(() => { onDraftChange?.(draft, blockReason === '', lookups, blockReason); }, [draft, blockReason, lookups, onDraftChange]);
  useEffect(() => {
    const controller = new AbortController();
    clinicalRequest<Prescription>('prescriptions/detail', { encounterId }, controller.signal).then(p => { if (!controller.signal.aborted) { setSaved(p); setLoaded(true); setError('');
      if (editable && !hadLocalDraft.current) {
        setItems(p.medicines.map(m => ({ hospitalMedicineId: m.hospitalMedicineId, medicineName: [m.medicineName,m.strength].filter(Boolean).join(' '), route: m.route ?? null, quantity: m.quantity, dosage: m.dosage, usageInstruction: m.usageInstruction ?? '', durationDays: m.durationDays ?? 1, total: null })));
        setNote(p.note ?? '');
      } } }).catch(e => {
      if (controller.signal.aborted) return;
      if (e instanceof ClinicalApiError && e.status === 404) { setSaved(null); setLoaded(true); }
      else setError(e instanceof Error ? e.message : 'Không thể đọc đơn thuốc.');
    });
    return () => controller.abort();
  }, [encounterId, editable]);
  useEffect(() => {
    if (searchTerm === query) return;
    const timer = setTimeout(() => {
      setQuery(searchTerm); setAfterId(null); setCatalogue(null); setSearchError('');
      setSearchLoading(!!searchTerm); setSearchGeneration(v => v + 1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm, query]);
  useEffect(() => {
    if (!editable || !loaded || !query || searchTerm !== query) return;
    const controller = new AbortController();
    Promise.resolve().then(() => {
      if (controller.signal.aborted) return;
      setSearchLoading(true); setSearchError('');
      return clinicalRequest<MedicineSearchCursorResponse>('hospital-medicines/search-cursor', { keyword: query, afterId, size: 20 }, controller.signal)
        .then(data => {
          if (controller.signal.aborted) return;
          if (data.hasMore && (!Number.isSafeInteger(data.nextCursor) || (data.nextCursor ?? 0) <= (afterId ?? 0))) throw new Error('Không thể tải tiếp kết quả thuốc. Vui lòng tìm kiếm lại.');
          setCatalogue(current => afterId == null ? data : ({ ...data,
            content: Array.from(new Map([...(current?.content ?? []), ...data.content].map(medicine => [medicine.id, medicine])).values()),
          }));
        })
        .catch(e => { if (!controller.signal.aborted) setSearchError(e instanceof Error ? e.message : 'Không tải được danh mục thuốc.'); })
        .finally(() => { if (!controller.signal.aborted) setSearchLoading(false); });
    });
    return () => controller.abort();
  }, [editable, loaded, saved, query, searchTerm, afterId, searchRevision]);
  function resetSearch() {
    setQuery(''); setCatalogue(null); setSearchError(''); setSearchLoading(false); setAfterId(null);
  }
  const loadMoreMedicines = useCallback(() => {
    if (blocked || searchPending || searchLoading || searchError || !catalogue?.hasMore || catalogue.nextCursor == null) return;
    setSearchLoading(true); setAfterId(catalogue.nextCursor);
  }, [blocked, searchPending, searchLoading, searchError, catalogue]);
  function addMedicine(medicine: MedicineSearchItem) {
    if (blocked || !editable || editor || items.length >= 100 || items.some(item => item.hospitalMedicineId === medicine.id) || medicine.total <= 0 || checkMedicineAllergy(medicine, allergies).length) return;
    setVerifiedMedicines(current => ({ ...current, [medicine.id]: medicine }));
    editorOpener.current = document.activeElement as HTMLElement;
    setEditor({ editing: false, item: {
      hospitalMedicineId: medicine.id, medicineName: [medicine.medicineName, medicine.strength].filter(Boolean).join(' '),
      route: medicine.route ?? null, total: medicine.total, quantity: 1, dosage: '', usageInstruction: '', durationDays: 1,
    } });
  }
  async function deleteSaved() {
    if (deleteLock.current || blocked || !window.confirm('Xóa đơn thuốc đã lưu của lượt khám đang điều trị?')) return;
    deleteLock.current = true; setDeleting(true); setError('');
    try { await clinicalRequest('prescriptions/delete', { encounterId }); setSaved(null); setItems([]); setNote(''); clearPrescriptionDraft(encounterId); }
    catch(e) { setError(e instanceof Error ? e.message : 'Không thể xóa đơn thuốc.'); }
    finally { deleteLock.current = false; setDeleting(false); }
  }
  return <section aria-label="Đơn thuốc" className="space-y-5 rounded-lg border border-slate-300 bg-white p-5 shadow-card sm:p-6"><h2 className="relative inline-block pb-2 text-lg font-bold text-ink after:absolute after:bottom-0 after:left-0 after:h-[3px] after:w-16 after:rounded-full after:bg-danger/80 after:content-['']">Đơn thuốc</h2>
    <LiveAllergyAlert allergies={allergies} sticky={false} />
    {editable && allergies.some(a => a.type === 'DRUG' && a.ingredientId == null) && <p className="text-sm text-amber-800">Có khai báo thuốc chưa liên kết hoạt chất. Hãy đối chiếu tên thuốc, phản ứng và ghi chú với người bệnh; hệ thống không tự suy đoán từ tên gần giống.</p>}
    {editable && allergyBlocked && <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"><p>Chưa thể hoàn tất đơn: có thuốc xung đột dị ứng hoặc chưa kiểm tra được thành phần. Kiểm tra từng thuốc bên dưới.</p><button type="button" disabled={blocked} className="mt-2 min-h-11 font-semibold underline" onClick={() => { setVerifiedMedicines({}); setCheckRevision(v => v + 1); }}>Tải lại thành phần thuốc</button></div>}
    <ToastMessage message={error} tone="error" durationMs={6000} /><ToastMessage message={storageError} tone="warning" durationMs={6000} />
    {!loaded && !error && <p role="status">Đang tải đơn thuốc…</p>}
    {saved && !editable ? <><p className="text-sm text-slate-500">Đơn #{saved.id} · {new Date(saved.prescriptedDate).toLocaleString('vi-VN')} · Đã lưu</p>{saved.note && <p className="whitespace-pre-wrap text-sm">{saved.note}</p>}<ul className="divide-y">{saved.medicines.map(m => <li key={m.id} className="space-y-1 py-3 text-sm"><h3 className="font-bold">{m.medicineName} {m.strength}</h3><p>Số lượng: {m.quantity} · {m.durationDays ? `${m.durationDays} ngày` : 'Theo chỉ dẫn'}</p><p>Liều dùng: {m.dosage}</p>{m.usageInstruction && <p>Cách dùng: {m.usageInstruction}</p>}</li>)}</ul></> : loaded && !editable ? <><p className="text-sm text-slate-500">{items.length ? 'Đơn thuốc đã lưu cùng lượt khám.' : 'Lượt khám chưa có đơn thuốc.'}</p><ul>{items.map(i => <li key={i.hospitalMedicineId} className="py-2 text-sm">{i.medicineName} · {i.quantity} · {i.dosage}</li>)}</ul></> : loaded && <>
      {saved && <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-amber-800">Đang chỉnh sửa đơn #{saved.id}. Nội dung mới được lưu khi hoàn tất lượt khám.</p><button type="button" disabled={blocked} className="text-sm font-bold text-rose-700" onClick={() => void deleteSaved()}>Xóa đơn đã lưu</button></div>}
      <div className="space-y-4" aria-label="Tìm và chọn thuốc">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="min-w-0 flex-1 text-sm font-bold text-slate-700">Tìm thuốc trong cơ sở
            <span className="relative mt-2 block">
              <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <input ref={searchInput} className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-10 text-sm font-normal text-ink outline-none focus:border-primary focus:ring-2 focus:ring-tint disabled:bg-slate-100"
                maxLength={255} value={keyword} disabled={blocked} placeholder="Tìm theo tên thuốc hoặc hoạt chất"
                onChange={e => { setKeyword(e.target.value); if (!e.target.value.trim()) resetSearch(); }} />
              {keyword && <button type="button" aria-label="Xóa từ khóa tìm thuốc" disabled={blocked}
                onClick={() => { setKeyword(''); resetSearch(); searchInput.current?.focus({ preventScroll: true }); }}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-500 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-primary"><X aria-hidden="true" className="size-4" /></button>}
            </span>
          </label>
        </div>
        <div className="h-[24rem]">{!searchTerm ? <p className="flex h-full items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 text-center text-sm text-ink-muted">Kết quả tìm kiếm sẽ hiển thị ở đây</p>
          : searchPending ? <p role="status" className="flex h-full items-center justify-center rounded-lg border border-slate-200 text-center text-sm text-ink-muted">Đang tìm thuốc…</p>
          : <MedicineSearchResults key={`${query}:${searchGeneration}`} catalogue={catalogue} loading={searchLoading} error={searchError}
              selectedIds={items.map(item => item.hospitalMedicineId)} disabled={blocked} allergies={allergies}
              onAdd={addMedicine} onRetry={() => { setSearchLoading(true); setSearchRevision(v => v + 1); }}
              onLoadMore={loadMoreMedicines} />}</div>
      </div>
      <div className="space-y-4 border-t border-slate-200 pt-6"><div className="flex items-center gap-2"><h3 className="text-lg font-bold text-navy">Thuốc đã kê</h3><span aria-label={`${items.length} thuốc trong đơn`} className="inline-flex min-w-6 items-center justify-center rounded-full border border-tint-border bg-tint px-2 text-xs font-semibold leading-5 tabular-nums text-primary">{items.length}</span></div><fieldset disabled={!editable || blocked} className="space-y-4">
        {items.map(item => <div key={item.hospitalMedicineId} className="space-y-3 rounded-lg border border-slate-200 p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0"><h3 className="break-words text-base font-semibold text-ink">{item.medicineName}</h3>{item.route && item.route.trim() && <p className="mt-0.5 text-sm text-ink-muted">Đường dùng: {item.route.trim()}</p>}</div>
            <div className="relative shrink-0" onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpenItemMenu(null); }}>
              <button type="button" aria-label={`Thao tác thuốc ${item.medicineName}`} aria-haspopup="menu" aria-expanded={openItemMenu === item.hospitalMedicineId}
                className="rounded-lg p-1.5 text-ink-muted hover:bg-tint hover:text-ink focus-visible:outline-2 focus-visible:outline-primary"
                onClick={() => setOpenItemMenu(current => current === item.hospitalMedicineId ? null : item.hospitalMedicineId)}><MoreHorizontal aria-hidden="true" className="size-4" /></button>
              {openItemMenu === item.hospitalMedicineId && <div role="menu" className="absolute right-0 z-20 mt-1 w-40 rounded-lg border border-slate-200 bg-white py-1 shadow-md">
                <button type="button" role="menuitem" aria-label={`Sửa thuốc ${item.medicineName}`} className="w-full px-3 py-2 text-left text-sm font-semibold text-ink hover:bg-tint"
                  onClick={() => { setOpenItemMenu(null); editorOpener.current = document.activeElement as HTMLElement; setEditor({ item: { ...item }, editing: true }); }}>Sửa</button>
                <button type="button" role="menuitem" aria-label={`Bỏ thuốc ${item.medicineName}`} className="w-full px-3 py-2 text-left text-sm font-semibold text-rose-700 hover:bg-rose-50"
                  onClick={() => { setOpenItemMenu(null); setItems(current => current.filter(row => row.hospitalMedicineId !== item.hospitalMedicineId)); }}>Bỏ thuốc</button>
              </div>}
            </div>
          </div>
          {allergyProblems[item.hospitalMedicineId]?.map(reason => <p key={reason} className="text-sm text-rose-800">{reason}</p>)}
          {item.total != null && item.quantity > item.total && <p className="text-sm text-amber-800">Số lượng kê vượt tồn kho ({item.total}); cần thông báo người bệnh.</p>}
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            {([['Số lượng', item.quantity], ['Số ngày', item.durationDays], ['Liều dùng', item.dosage.trim() || '-'], ['Hướng dẫn sử dụng', item.usageInstruction.trim() || '-']] as const).map(([label, value]) =>
              <div key={label} className="min-w-0"><dt className="font-semibold text-slate-500">{label}</dt><dd className="break-words whitespace-pre-wrap">{value}</dd></div>)}
          </dl>
        </div>)}
        {invalidDraft && <p role="alert" className="text-sm text-amber-800">Kiểm tra số lượng, số ngày, liều dùng cho từng thuốc. Lời dặn tối đa 500 ký tự; có thể lưu lời dặn mà không kê thuốc.</p>}<p role="status" className="text-sm text-slate-500">{items.length ? `${items.length} thuốc trong bản nháp · Lưu cùng lúc hoàn tất khám` : 'Chưa kê thuốc cho lượt khám này.'}</p></fieldset></div>
    </>}
    {editor && editable && <MedicineEditorModal initial={editor.item} patientName={patientName} editing={editor.editing} disabled={blocked}
      allergyReasons={checkMedicineAllergy(verifiedMedicines[editor.item.hospitalMedicineId], allergies)}
      onSave={item => {
        if (blocked || checkMedicineAllergy(verifiedMedicines[item.hospitalMedicineId], allergies).length) return;
        setItems(current => editor.editing ? current.map(row => row.hospitalMedicineId === item.hospitalMedicineId ? item : row)
          : current.length >= 100 || current.some(row => row.hospitalMedicineId === item.hospitalMedicineId) ? current : [...current, item]);
      }}
      onClose={() => {
        setEditor(null);
        const target = editorOpener.current;
        if (target?.isConnected && !target.matches(':disabled')) target.focus({ preventScroll: true });
        else searchInput.current?.focus({ preventScroll: true });
      }} />}
  </section>;
}
