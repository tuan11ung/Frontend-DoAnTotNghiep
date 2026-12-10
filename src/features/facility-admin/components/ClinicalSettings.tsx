"use client";

import { AdminListLoadError } from '@/src/shared/components/admin-table/AdminListLoadError';
import { Pencil } from 'lucide-react';
import { AdminTableAction } from '@/src/shared/components/admin-table/AdminTableAction';
import { AdminDetailRow } from '@/src/shared/components/admin-table/AdminDetailRow';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { AddButton } from '@/src/shared/components/AddButton';
import { AdminListPanel, AdminListToolbar } from '@/src/shared/components/admin-table/AdminListPanel';
import { DataTablePagination } from '@/src/shared/components/pagination';
import { AdminTable as ScrollableTable, AdminTableColumns } from '@/src/shared/components/admin-table/AdminTable';
import { AdminTableText } from '@/src/shared/components/admin-table/AdminTableText';
import { PriceInput } from '@/src/shared/components/PriceInput';
import { SearchableDropdown } from '@/src/shared/components/SearchableDropdown';
import { adminRequest, loadAdminPages, type PageResponse } from '../api/admin-api-client';
import type { MedicalService, RankCatalogItem } from '../types';
const field='mt-1 block w-full rounded-lg border bg-white p-2 mc-control-text';
const button='rounded-lg bg-primary px-4 py-2 mc-button-text font-bold text-white disabled:opacity-50';
const errorText=(e:unknown)=>e instanceof Error?e.message:'Không thể xử lý yêu cầu.';
interface Price { id: number; rankId: number; price: number }
const MAX_RANK_PRICE = 999999999999;

function RankPriceForm({ rank, configuredPrice, busy, saving, onSave }: {
  rank: RankCatalogItem;
  configuredPrice?: Price;
  busy: boolean;
  saving: boolean;
  onSave: (rankId: number, price: number, id?: number) => Promise<void>;
}) {
  const id = useId();
  const originalPrice = configuredPrice?.price ?? null;
  const [price, setPrice] = useState<number | null>(originalPrice);
  const isDirty = price !== originalPrice;
  const isValid = price !== null && price >= 1 && price <= MAX_RANK_PRICE;
  const canSave = !busy && isDirty && isValid;

  return (
    <form
      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-4 lg:grid-cols-[minmax(0,1fr)_220px_100px] lg:gap-4"
      onSubmit={event => {
        event.preventDefault();
        if (canSave && price !== null) {
          void onSave(rank.id, price, configuredPrice?.id);
        }
      }}
    >
      <div className="col-span-2 min-w-0 lg:col-span-1">
        <label htmlFor={id} className="block mc-form-label font-medium text-slate-900 [overflow-wrap:anywhere]">
          {rank.name}
        </label>
        {!configuredPrice && (
          <p className="mt-1 mc-caption text-amber-800">Chưa cấu hình</p>
        )}
      </div>

      <div className="min-w-0">
        <div className="relative">
          <PriceInput
            id={id}
            unit="vnd"
            aria-label={`Giá khám (VNĐ) - ${rank.name}`}
            aria-describedby={isDirty && !isValid ? `${id}-error` : undefined}
            aria-invalid={isDirty && !isValid ? true : undefined}
            className="block h-10 w-full rounded-lg border border-slate-300 bg-white py-2 pl-3 pr-9 mc-control-text tabular-nums text-slate-900 focus-visible:border-primary-pressed focus-visible:outline-2 focus-visible:outline-primary-pressed disabled:cursor-not-allowed disabled:bg-slate-50"
            placeholder="Nhập giá"
            required
            value={price}
            onValueChange={setPrice}
            min={1}
            max={MAX_RANK_PRICE}
            disabled={busy}
          />
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-3 flex items-center mc-caption text-slate-600">
            ₫
          </span>
        </div>
        {isDirty && !isValid && (
          <p id={`${id}-error`} className="mt-1 mc-caption text-rose-700">
            {price === null
              ? 'Vui lòng nhập giá khám.'
              : `Nhập giá từ 1 đến ${MAX_RANK_PRICE.toLocaleString('vi-VN')} ₫.`}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={!canSave}
        aria-label={`Lưu giá - ${rank.name}`}
        aria-busy={saving}
        className="h-10 min-w-24 shrink-0 self-start whitespace-nowrap rounded-lg bg-primary px-3 mc-button-text font-semibold text-white transition-colors hover:bg-primary-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pressed disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 disabled:hover:bg-slate-100"
      >
        {saving ? 'Đang lưu…' : 'Lưu giá'}
      </button>
    </form>
  );
}

export function RankPrices({ ranks, enabled = true }: { ranks: RankCatalogItem[]; enabled?: boolean }) {
  const [prices, setPrices] = useState<Price[] | null>(null);
  const [revision, setRevision] = useState(0);
  const [loadedRevision, setLoadedRevision] = useState(-1);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [savingRankId, setSavingRankId] = useState<number | null>(null);
  const lock = useRef(false);
  const refreshing = loadedRevision !== revision;
  const busy = savingRankId !== null || refreshing;

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    loadAdminPages<Price>('rank-prices/search', { keyword: null })
      .then(items => {
        if (!active) return;
        setPrices(items);
        setLoadedRevision(revision);
        setLoadError('');
      })
      .catch(cause => {
        if (active) setLoadError(errorText(cause));
      });
    return () => { active = false; };
  }, [enabled, revision]);

  async function save(rankId: number, price: number, id?: number) {
    if (lock.current || refreshing) return;
    lock.current = true;
    setSavingRankId(rankId);
    setError('');
    setNotice('');
    try {
      await adminRequest('rank-prices/save', { id, rankId, price });
      setNotice('Đã lưu giá khám dịch vụ. Lịch của trình độ này sẽ có thể đặt khi đủ điều kiện.');
      // Reload authoritative prices (including the ID of newly configured rows).
      setRevision(value => value + 1);
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      lock.current = false;
      setSavingRankId(null);
    }
  }

  return (
    <section className="min-h-0 w-full self-start space-y-4 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="space-y-1">
        <h2 className="mc-card-heading font-semibold text-slate-900">Cấu hình giá khám</h2>
        <p className="mc-body text-slate-600">Thiết lập giá khám dịch vụ tương ứng với từng trình độ bác sĩ.</p>
      </div>

      <p className="rounded-lg bg-slate-50 px-4 py-3 mc-body text-slate-600">
        Cần thiết lập giá khám cho trình độ bác sĩ tương ứng trước khi mở đặt lịch khám dịch vụ.
      </p>

      {error && <p role="alert" className="mc-body text-rose-700">{error}</p>}
      {notice && <p role="status" className="mc-body text-emerald-800">{notice}</p>}
      {loadError && (
        <AdminListLoadError
          message={loadError}
          onRetry={() => {
            setLoadError('');
            setRevision(value => value + 1);
          }}
        />
      )}
      {refreshing && !loadError && (
        <p role="status" className="mc-body text-slate-600">
          {prices === null ? 'Đang tải bảng giá…' : 'Đang cập nhật bảng giá…'}
        </p>
      )}

      {prices && ranks.length === 0 && (
        <p className="py-4 mc-body text-slate-600">Chưa có trình độ bác sĩ để cấu hình giá khám.</p>
      )}
      {prices && ranks.length > 0 && (
        <div aria-busy={busy}>
          <div className="hidden grid-cols-[minmax(0,1fr)_220px_100px] gap-4 border-b border-slate-200 pb-3 mc-table-header font-medium text-slate-600 lg:grid">
            <span>Trình độ bác sĩ</span>
            <span>Giá khám (VNĐ)</span>
            <span aria-hidden="true" />
          </div>
          <div className="divide-y divide-slate-200">
            {ranks.map(rank => {
              const configuredPrice = prices.find(item => item.rankId === rank.id);
              return (
                <RankPriceForm
                  key={`${rank.id}:${configuredPrice?.id ?? 'new'}:${configuredPrice?.price ?? ''}`}
                  rank={rank}
                  configuredPrice={configuredPrice}
                  busy={busy}
                  saving={savingRankId === rank.id}
                  onSave={save}
                />
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
interface Parameter {id:number;serviceId:number;code?:string;name:string;unit?:string;referenceLow?:number;referenceHigh?:number;displayOrder:number}
export function LabParameters({services}:{services:MedicalService[]}){
 const [serviceId,setServiceId]=useState(''),[parameterData,setParameterData]=useState<PageResponse<Parameter>|null>(null),[page,setPage]=useState(0),[pageSize,setPageSize]=useState(20),[editor,setEditor]=useState<Partial<Parameter>|null>(null),[revision,setRevision]=useState(0),[error,setError]=useState(''),[busy,setBusy]=useState(false);const lock=useRef(false);
 const [listError, setListError] = useState('');
 const rows=parameterData?.content??[];
 useEffect(()=>{if(!serviceId)return;const c=new AbortController();adminRequest<PageResponse<Parameter>>('lab-parameters/search',{serviceId:Number(serviceId),pageable:{page,size:pageSize}},c.signal).then(d=>{if(c.signal.aborted)return;if(page>0&&page>=d.totalPages){setPage(Math.max(0,d.totalPages-1));setParameterData(null);return;}setParameterData(d);setListError('');}).catch(e=>{if(!c.signal.aborted){setParameterData(null);setListError(errorText(e));}});return()=>c.abort();},[serviceId,revision,page,pageSize]);

 async function save(e:FormEvent<HTMLFormElement>){e.preventDefault();if(lock.current)return;const d=new FormData(e.currentTarget);const low=d.get('referenceLow'),high=d.get('referenceHigh');if(low&&high&&Number(low)>Number(high)){setError('Ngưỡng thấp không được lớn hơn ngưỡng cao.');return;}lock.current=true;setBusy(true);setError('');try{await adminRequest('lab-parameters/save',{id:editor?.id,serviceId:Number(serviceId),code:d.get('code')||null,name:d.get('name'),unit:d.get('unit')||null,referenceLow:low?Number(low):null,referenceHigh:high?Number(high):null,displayOrder:Number(d.get('displayOrder'))});setEditor(null);setRevision(v=>v+1);}catch(e){setError(errorText(e));}finally{lock.current=false;setBusy(false);}}
 return <AdminListPanel appointmentListLayout title="Chỉ số xét nghiệm" headingLevel="h1"
   actions={serviceId && <AddButton onClick={() => setEditor({ displayOrder: parameterData?.totalElements ?? 0 })}>Thêm chỉ số</AddButton>}
   headerContent={<AdminListToolbar className="min-w-0 basis-full border-0 bg-transparent p-0 sm:px-0" disabled={busy || (!!serviceId && !parameterData && !listError)} compact>
     <SearchableDropdown hideLabel placement="overlay" className="min-w-0 flex-1 basis-72" label="Dịch vụ xét nghiệm" options={services.map(s=>({value:String(s.id),label:`${s.code} · ${s.name}`}))} value={serviceId} onChange={value=>{if(value===serviceId)return;setListError('');setServiceId(value);setEditor(null);setPage(0);setParameterData(null);setError('');}} placeholder="Chọn dịch vụ" searchPlaceholder="Tìm theo mã hoặc tên dịch vụ" />
   </AdminListToolbar>}>
   {error && <p role="alert" className="px-5 py-3 mc-body text-rose-700">{error}</p>}
   {listError && <AdminListLoadError message={listError} onRetry={() => { setListError(''); setRevision(value => value + 1); }} />}
   {serviceId && <>
     <ScrollableTable compactActions stickyActions maxHeight="none" label="Danh sách chỉ số xét nghiệm" key={`${serviceId}:${page}:${pageSize}`}><table className="w-full text-left mc-body" style={{minWidth:760}}><AdminTableColumns fixedLastColumn widths={[300,160,220,80]} /><thead className="bg-slate-50"><tr><th scope="col" className="p-3">Chỉ số</th><th scope="col" className="p-3">Đơn vị</th><th scope="col" className="p-3">Khoảng tham chiếu</th><th scope="col" className="p-3">Thao tác</th></tr></thead><tbody className="divide-y">{rows.map(p=><AdminDetailRow key={p.id} title={`Chi tiết chỉ số ${p.name}`} disabled={busy} fields={[["Tên chỉ số", p.name], ["Mã", p.code], ["Đơn vị", p.unit], ["Ngưỡng thấp", p.referenceLow], ["Ngưỡng cao", p.referenceHigh], ["Thứ tự", p.displayOrder]]}><td className="p-3"><strong><AdminTableText plain text={p.name} /></strong><p>{p.code}</p></td><td className="p-3">{p.unit?.trim() || '-'}</td><td className="p-3">{p.referenceLow == null && p.referenceHigh == null ? '-' : `${p.referenceLow ?? '-'} đến ${p.referenceHigh ?? '-'}`}</td><td className="p-3"><AdminTableAction icon={<Pencil />} label="Chỉnh sửa" disabled={busy} onClick={()=>setEditor(p)} /></td></AdminDetailRow>)}</tbody></table>{!parameterData&&!listError&&<p role="status" className="px-5 py-3 mc-body text-slate-600">Đang tải chỉ số…</p>}</ScrollableTable><DataTablePagination pageIndex={page} pageSize={pageSize} totalRecords={parameterData?.totalElements??0} disabled={busy||!parameterData||Boolean(listError)} ariaLabel="Phân trang chỉ số xét nghiệm" onPageChange={next=>{setParameterData(null);setPage(next);}} onPageSizeChange={size=>{setParameterData(null);setPage(0);setPageSize(size);}} />{parameterData&&rows.length===0&&<p className="px-5 py-3 mc-body text-slate-600">Chưa có chỉ số cho dịch vụ này.</p>}</>}
 {editor&&<form className="mx-5 mb-4 max-h-[40dvh] shrink-0 overflow-y-auto" key={editor.id??'new'} onSubmit={save}><fieldset disabled={busy} className="grid gap-4 rounded-xl border p-4 sm:grid-cols-2">{(['name','code','unit','referenceLow','referenceHigh','displayOrder'] as const).map(k=><label key={k} className="mc-form-label font-bold">{{name:'Tên chỉ số',code:'Mã',unit:'Đơn vị',referenceLow:'Ngưỡng thấp',referenceHigh:'Ngưỡng cao',displayOrder:'Thứ tự'}[k]}<input className={field} name={k} required={k==='name'||k==='displayOrder'} maxLength={k==='code'?20:k==='unit'?50:255} type={['referenceLow','referenceHigh','displayOrder'].includes(k)?'number':'text'} step={k==='displayOrder'?1:'0.0001'} min={k==='displayOrder'?0:undefined} defaultValue={editor[k]??''}/></label>)}<button className={button}>Lưu chỉ số</button><button type="button" onClick={()=>setEditor(null)}>Hủy</button></fieldset></form>}
 </AdminListPanel>;
}
