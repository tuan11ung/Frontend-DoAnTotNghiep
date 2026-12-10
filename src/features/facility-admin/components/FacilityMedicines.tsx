'use client';

import { AdminAdvancedFilters } from '@/src/shared/components/admin-table/AdminAdvancedFilters';
import { AdminListFilter } from '@/src/shared/components/admin-table/AdminListFilter';
import { AdminDetailRow } from '@/src/shared/components/admin-table/AdminDetailRow';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, Pencil, Pill, Plus } from 'lucide-react';
import { AdminListPanel, AdminListToolbar } from '@/src/shared/components/admin-table/AdminListPanel';
import { AdminTableAction } from '@/src/shared/components/admin-table/AdminTableAction';
import { AdminTable, AdminTableColumns } from '@/src/shared/components/admin-table/AdminTable';
import { AdminTableText } from '@/src/shared/components/admin-table/AdminTableText';
import { AutoSearchBar } from '@/src/shared/components/AutoSearchBar';
import { Modal } from '@/src/shared/components/Modal';
import { DataTablePagination } from '@/src/shared/components/pagination';
import { ToastMessage } from '@/src/shared/components/ToastMessage';
import { AdminApiError, adminRequest, loadAdminPages, type PageResponse } from '../api/admin-api-client';

interface Medicine {
  medicineId: number;
  code: string;
  name: string;
  strength?: string | null;
  form?: string | null;
  total?: number | null;
  version?: string | null;
}

const primary = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 mc-button-text font-bold text-white hover:bg-primary-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pressed disabled:opacity-50';
const secondary = 'inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 mc-button-text font-semibold text-slate-700 hover:bg-tint hover:text-primary-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pressed disabled:opacity-50';
const field = 'mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 mc-control-text focus-visible:outline-2 focus-visible:outline-primary-pressed';

export function FacilityMedicines({ enabled = true }: { enabled?: boolean }) {
  const [catalog, setCatalog] = useState(false);
  const [stockStatus, setStockStatus] = useState('ALL');
  const [inventory, setInventory] = useState<Medicine[] | null>(null);
  const filtered = !catalog && stockStatus !== 'ALL';
  const [keyword, setKeyword] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [rows, setRows] = useState<PageResponse<Medicine> | null>(null);
  const [editor, setEditor] = useState<Medicine | null>(null);
  const [revision, setRevision] = useState(0);
  const [listError, setListError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const editorTrigger = useRef<HTMLButtonElement>(null);
  const widths = catalog ? [320, 180, 80] : [320, 180, 120, 80];

  useEffect(() => {
    if (!enabled || !filtered) return;
    const controller = new AbortController();
    loadAdminPages<Medicine>('hospital-medicines/search', { keyword: query }, controller.signal)
      .then(items => { if (!controller.signal.aborted) setInventory(items); })
      .catch(error => {
        if (!controller.signal.aborted) setListError(error instanceof Error ? error.message : 'Không thể tải tồn kho.');
      });
    return () => controller.abort();
  }, [enabled, filtered, query, revision]);

  useEffect(() => {
    if (!enabled || filtered) return;
    const controller = new AbortController();
    const path = catalog ? 'hospital-medicines/catalog/search' : 'hospital-medicines/search';
    adminRequest<PageResponse<Medicine>>(path, { keyword: query, pageable: { page, size: pageSize } }, controller.signal)
      .then(result => {
        if (controller.signal.aborted) return;
        if (page > 0 && page >= result.totalPages) {
          setPage(Math.max(0, result.totalPages - 1));
          return;
        }
        setRows(result);
      })
      .catch(error => {
        if (!controller.signal.aborted) setListError(error instanceof Error ? error.message : 'Không thể tải danh sách thuốc.');
      });
    return () => controller.abort();
  }, [enabled, catalog, query, page, pageSize, revision, filtered]);

  const applySearch = useCallback((nextQuery: string) => {
    setInventory(null);
    setQuery(nextQuery);
    setPage(0);
    setRows(null);
    setListError('');
  }, []);

  function switchCatalog(next: boolean) {
    setKeyword('');
    applySearch('');
    setStockStatus('ALL');
    setCatalog(next);
  }

  function closeEditor() {
    setEditor(null);
    requestAnimationFrame(() => {
      const trigger = editorTrigger.current;
      (trigger?.isConnected ? trigger : heading.current)?.focus();
    });
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor || lock.current) return;
    const data = new FormData(event.currentTarget);
    const reason = String(data.get('reason') ?? '').trim();
    if (!reason) {
      setSaveError('Vui lòng nhập lý do kiểm kê.');
      return;
    }
    lock.current = true;
    setBusy(true);
    setSaveError('');
    setNotice('');
    try {
      await adminRequest('hospital-medicines/save', {
        medicineId: editor.medicineId,
        total: Number(data.get('total')),
        expectedTotal: editor.total ?? null,
        expectedVersion: editor.version ?? null,
        reason,
      });
      setEditor(null);
      setRows(null);
      setInventory(null);
      setRevision(value => value + 1);
      if (catalog) switchCatalog(false);
      setNotice(catalog ? 'Đã thêm thuốc vào cơ sở.' : 'Đã cập nhật tồn kho.');
      requestAnimationFrame(() => heading.current?.focus());
    } catch (error) {
      if (!catalog && error instanceof AdminApiError && error.status === 409) {
        setRows(null);
        setInventory(null);
        setRevision(value => value + 1);
        setSaveError('Tồn kho đã thay đổi. Đóng hộp thoại rồi mở lại thuốc để xem số lượng mới.');
      } else {
        setSaveError(error instanceof Error ? error.message : 'Không thể lưu thuốc.');
      }
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  const matching = inventory?.filter(item => stockStatus === 'IN_STOCK' ? Number(item.total) > 0 : item.total === 0);
  const total = filtered ? matching?.length ?? 0 : rows?.totalElements ?? 0;
  const pageIndex = Math.min(page, Math.max(0, Math.ceil(total / pageSize) - 1));
  const visible = filtered ? matching?.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize) : rows?.content;

  function changeStockStatus(next: string) {
    if (next === stockStatus) return;
    if (next === 'ALL' || stockStatus === 'ALL') { setInventory(null); setRows(null); }
    if (listError && filtered && next !== 'ALL') setRevision(value => value + 1);
    setListError('');
    setPage(0);
    setStockStatus(next);
  }

  const editorTitle = catalog ? 'Thêm thuốc vào cơ sở' : 'Điều chỉnh tồn kho';

  return (
    <AdminListPanel appointmentListLayout title={catalog ? 'Danh mục thuốc dùng chung' : 'Quản lý thuốc của cơ sở'}
      description={catalog ? 'Chọn thuốc để thêm vào danh mục của cơ sở.' : 'Quản lý danh mục thuốc và số lượng tồn kho.'}
      icon={<Pill className="size-5" />} headingLevel="h1" headingRef={heading}
      actions={<button type="button" className={catalog ? secondary : primary} onClick={() => switchCatalog(!catalog)} disabled={busy}>
        {catalog ? <><ArrowLeft aria-hidden="true" className="size-4" /> Về thuốc cơ sở</> : <><Plus aria-hidden="true" className="size-4" /> Thêm thuốc</>}
      </button>}
      headerContent={<AdminListToolbar className="min-w-0 basis-full border-0 bg-transparent p-0 sm:px-0" disabled={busy || (!visible && !listError)} compact>
        <AutoSearchBar className="min-w-0 flex-1 basis-48 sm:min-w-48" aria-label="Tìm thuốc" placeholder="Tìm theo mã hoặc tên thuốc"
          maxLength={255} value={keyword} appliedValue={query} onValueChange={setKeyword} onSearch={applySearch} />
        {!catalog && <AdminAdvancedFilters activeCount={Number(filtered)} onReset={() => changeStockStatus('ALL')}>
          <AdminListFilter stackedLabel floatingResults label="Trạng thái tồn kho" value={stockStatus}
            options={[{ value: 'ALL', label: 'Tất cả trạng thái' }, { value: 'IN_STOCK', label: 'Còn thuốc' }, { value: 'OUT_OF_STOCK', label: 'Hết thuốc' }]}
            onChange={changeStockStatus} />
        </AdminAdvancedFilters>}
      </AdminListToolbar>}>

      <AdminTable compactActions stickyActions label={catalog ? 'Danh mục thuốc dùng chung' : 'Danh sách thuốc của cơ sở'} maxHeight="none" key={`${catalog}:${page}:${pageSize}:${query}`}>
        <table className="w-full text-left text-sm" style={{ minWidth: widths.reduce((total, width) => total + width, 0) }}>
          <AdminTableColumns fixedLastColumn widths={widths} />
          <thead className="bg-slate-50">
            <tr>
              <th scope="col" className="px-5 py-3">Thuốc</th>
              <th scope="col" className="px-4 py-3">Dạng bào chế</th>
              {!catalog && <th scope="col" className="px-4 py-3 text-right">Tồn kho</th>}
              <th scope="col" className="px-5 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visible?.map(medicine => (
              <AdminDetailRow title={`Chi tiết thuốc ${medicine.name}`} disabled={busy} fields={[["Tên thuốc", medicine.name], ["Mã thuốc", medicine.code], ["Hàm lượng", medicine.strength], ["Dạng bào chế", medicine.form], ...(!catalog ? [["Tồn kho", medicine.total] as const] : [])]} key={medicine.medicineId} className="hover:bg-tint/20">
                <td className="px-5 py-4">
                  <p className="font-bold text-slate-900"><AdminTableText plain text={[medicine.name, medicine.strength].filter(Boolean).join(' ')} /></p>
                  <p className="mt-1 font-mono mc-caption text-slate-600"><AdminTableText plain text={medicine.code} lines={1} /></p>
                </td>
                <td className="px-4 py-4 text-slate-700"><AdminTableText plain text={medicine.form} /></td>
                {!catalog && <td className="px-4 py-4 text-right font-semibold text-slate-800">{medicine.total ?? '-'}</td>}
                <td className="px-5 py-4 text-right">
                  <div className="flex justify-end">
                    <AdminTableAction icon={catalog ? <Plus /> : <Pencil />} label={catalog ? "Thêm thuốc" : "Điều chỉnh tồn kho"}
                      disabled={busy} onClick={event => {
                        editorTrigger.current = event.currentTarget;
                        setSaveError('');
                        setEditor(medicine);
                      }} />

                  </div>
                </td>
              </AdminDetailRow>
            ))}
          </tbody>
        </table>
        {listError && <div role="alert" className="space-y-3 p-5 mc-body text-rose-700">
          <p>{listError}</p>
          <button type="button" className={secondary} onClick={() => { setListError(''); setRevision(value => value + 1); }}>Thử lại</button>
        </div>}
        {!visible && !listError && <p role="status" className="p-5 mc-body text-slate-600">Đang tải danh sách thuốc…</p>}
        {visible?.length === 0 && <p role="status" className="p-5 mc-body text-slate-600">
          {query || catalog || filtered ? 'Không tìm thấy thuốc phù hợp.' : 'Cơ sở chưa có thuốc trong danh mục.'}
        </p>}
      </AdminTable>
      <DataTablePagination pageIndex={pageIndex} pageSize={pageSize} totalRecords={total}
        disabled={busy || !visible} ariaLabel="Phân trang thuốc cơ sở"
        onPageChange={next => { setRows(null); setPage(next); }}
        onPageSizeChange={size => { setRows(null); setPage(0); setPageSize(size); }} />

      {editor && <Modal open size="lg" panelClassName="medconnect-admin-scope" aria-label={editorTitle} onClose={closeEditor} dismissible={!busy}>
        <div className="shrink-0 border-b border-slate-100 px-5 py-4">
          <h2 className="mc-dialog-title font-bold text-slate-950">{editorTitle}</h2>
          <p className="mt-1 break-words mc-body text-slate-600">{editor.code} · {editor.name}</p>
        </div>
        <form className="min-h-0 overflow-y-auto" onSubmit={save}>
          <fieldset disabled={busy} className="space-y-4 p-5">
            <label className="block mc-form-label font-semibold">Số lượng kiểm kê
              <input name="total" type="number" min={0} max={2147483647} step={1} required className={field} defaultValue={editor.total ?? 0} />
            </label>
            <label className="block mc-form-label font-semibold">Lý do
              <textarea name="reason" required maxLength={500} rows={3} className={field} />
            </label>
            {saveError && <p role="alert" className="mc-body text-rose-700">{saveError}</p>}
            <div className="flex justify-end gap-3">
              <button type="button" className={secondary} onClick={closeEditor}>Hủy</button>
              <button type="submit" className={primary}>{busy ? 'Đang lưu…' : catalog ? 'Thêm thuốc' : 'Lưu điều chỉnh'}</button>
            </div>
          </fieldset>
        </form>
      </Modal>}
      <ToastMessage message={notice} onDismiss={() => setNotice('')} />
    </AdminListPanel>
  );
}
