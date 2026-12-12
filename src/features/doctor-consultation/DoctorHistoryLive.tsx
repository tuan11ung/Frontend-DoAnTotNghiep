'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { consultationApi, type EncounterSummary } from './api/consultation-api';
import { publicRequest, type PublicDoctor } from '../public-data/public-api';
import { formatDisplayDate } from '@/src/shared/utils/date-format';
import { AutoSearchBar } from '@/src/shared/components/AutoSearchBar';
import { PaginationBar } from '@/src/shared/components/pagination/PaginationBar';
import { DateInput, dateInputIso } from '@/src/shared/components/DateInput';
import { AdminListToolbar } from '@/src/shared/components/admin-table/AdminListPanel';
import { AdminListFilter } from '@/src/shared/components/admin-table/AdminListFilter';
import { AdminAdvancedFilters } from '@/src/shared/components/admin-table/AdminAdvancedFilters';
type Row = EncounterSummary & { specialty: string };
const empty = {facility:'',specialty:''};
const PAGE_SIZE = 10;
export function DoctorHistoryLive({patientId,currentId}:{patientId:number;currentId:number}) {
  const [rows,setRows]=useState<Row[]|null>(null),[error,setError]=useState(''),[revision,retry]=useState(0);
  const [filters,setFilters]=useState(empty),[page,setPage]=useState(0);
  const [searchInput,setSearchInput]=useState(''),[keyword,setKeyword]=useState(''),[dateText,setDateText]=useState('');
  useEffect(()=>{
    const controller=new AbortController();
    async function load(){
      const history=[];
      for(let p=0;p<100;p++){
        const data=await consultationApi.history(patientId,p,controller.signal);
        history.push(...data.content.filter(e=>e.encounterId!==currentId));
        if(data.last)break;
        if(p===99)throw Error('Lịch sử quá lớn. Vui lòng liên hệ cơ sở để tra cứu đầy đủ.');
      }
      const result:Row[]=[];
      const specialties=new Map<number,string>();
      for(const detail of history){
        if(detail.staffId && !specialties.has(detail.staffId)){
          try {const doctor=await publicRequest<PublicDoctor>('directory/doctors/detail',{doctorId:detail.staffId},controller.signal);specialties.set(detail.staffId,doctor.specialtyName || 'Chưa cập nhật');}
          catch {controller.signal.throwIfAborted();specialties.set(detail.staffId,'Chưa cập nhật');}
        }
        result.push({...detail,specialty:specialties.get(detail.staffId || 0) || 'Chưa cập nhật'});
      }
      if(!controller.signal.aborted)setRows(result);
    }
    load().catch(e=>{if(!controller.signal.aborted){setRows(null);setError(e instanceof Error?e.message:'Không thể đọc lịch sử.');}});
    return ()=>controller.abort();
  },[patientId,currentId,revision]);
  function matchesKeyword(row: Row) {
    const text = keyword.trim().toLowerCase();
    if (text === '') return true;
    if (row.specialty.toLowerCase().includes(text)) return true;
    const diagnoses = row.diagnoses ?? [];
    for (const d of diagnoses) {
      const code = (d.icd10Code ?? '').toLowerCase();
      const name = (d.diagnosisText ?? d.icd10Name ?? '').toLowerCase();
      if (code.includes(text) || name.includes(text)) return true;
    }
    return false;
  }
  const dateIso = dateInputIso(dateText);
  const dateInvalid = dateText !== '' && dateIso === '';
  function matches(row: Row) {
    const day = row.appointmentDate.slice(0, 10);
    if (filters.facility !== '' && String(row.hospitalId) !== filters.facility) return false;
    if (filters.specialty !== '' && row.specialty !== filters.specialty) return false;
    if (dateIso !== '' && day !== dateIso) return false;
    return matchesKeyword(row);
  }
  function change(field: keyof typeof empty, value: string) {
    setFilters({ ...filters, [field]: value });
    setPage(0);
  }
  function diagnosisText(row: Row) {
    const parts = (row.diagnoses ?? []).map(d => {
      const name = d.diagnosisText ?? d.icd10Name ?? '';
      if (d.icd10Code && name) return `${name} (${d.icd10Code})`;
      if (d.icd10Code) return d.icd10Code;
      return name;
    }).filter(Boolean);
    if (parts.length === 0) return 'Chưa có chẩn đoán';
    return parts.join('; ');
  }
  const filtered = (rows ?? []).filter(matches);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageRows = filtered.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);
  const facilities = [...new Map((rows ?? []).map(r => [r.hospitalId, r.hospitalName])).entries()];
  const facilityOptions = [{ value: '', label: 'Tất cả cơ sở' }, ...facilities.map(([id, name]) => ({ value: String(id), label: name }))];
  const specialtyOptions = [{ value: '', label: 'Tất cả chuyên khoa' }, ...[...new Set((rows ?? []).map(r => r.specialty))].map(name => ({ value: name, label: name }))];
  const activeFilterCount = Number(filters.facility !== '') + Number(filters.specialty !== '');

  return <section aria-label="Danh sách lịch sử khám" className="min-w-0 space-y-4 rounded-lg border border-slate-300 bg-white p-5 shadow-card sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="relative inline-block pb-2 text-lg font-bold text-ink after:absolute after:bottom-0 after:left-0 after:h-[3px] after:w-16 after:rounded-full after:bg-danger/80 after:content-['']">Lịch sử khám</h2>
      {rows && <span className="text-xs font-semibold text-ink-muted tabular-nums">{filtered.length} lượt khám trước đây</span>}
    </div>
    <AdminListToolbar disabled={!rows} compact className="min-w-0 basis-full border-0 bg-transparent p-0 sm:px-0">
      <AutoSearchBar aria-label="Tìm theo chẩn đoán, mã ICD hoặc chuyên khoa" placeholder="Tìm theo chẩn đoán hoặc chuyên khoa..."
        className="min-w-0 flex-1" value={searchInput} appliedValue={keyword}
        onValueChange={setSearchInput} onSearch={value => { setKeyword(value); setPage(0); }} maxLength={255} />
      <div className="w-36 shrink-0">
        <label htmlFor="history-date" className="sr-only">Ngày khám</label>
        <DateInput id="history-date" value={dateText} required={false} pickerBelowField onChange={value => { setDateText(value); setPage(0); }}
          className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-3 pr-11 text-sm font-medium text-slate-800 hover:border-slate-400 focus-visible:outline-2 focus-visible:outline-primary-pressed"
          invalid={dateInvalid} describedBy={dateInvalid ? 'history-date-error' : undefined} />
      </div>
      <AdminAdvancedFilters disabled={!rows} activeCount={activeFilterCount} onReset={() => { setFilters(empty); setPage(0); }}>
        <AdminListFilter floatingResults stackedLabel label="Chuyên khoa" value={filters.specialty} options={specialtyOptions} onChange={value => change('specialty', value)} />
        <AdminListFilter floatingResults stackedLabel label="Cơ sở" value={filters.facility} options={facilityOptions} onChange={value => change('facility', value)} />
      </AdminAdvancedFilters>
      {dateInvalid && <p id="history-date-error" role="status" className="basis-full text-xs text-red-700">Nhập ngày hợp lệ theo định dạng DD/MM/YYYY.</p>}
    </AdminListToolbar>
    {error ? <p role="alert" className="text-sm">{error} <button className="font-semibold text-primary underline" onClick={() => { setError(''); setRows(null); retry(n => n + 1); }}>Thử lại</button></p>
      : !rows ? <p role="status" className="py-6 text-center text-sm text-ink-muted">Đang tải bệnh sử và chẩn đoán…</p>
      : <>
        {filtered.length === 0 && <p role="status" className="rounded-lg border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-ink-muted">{rows.length === 0 ? 'Chưa có lượt khám trước đó.' : 'Không có lượt khám phù hợp với bộ lọc.'}</p>}
        <ul className="divide-y divide-slate-200 border-t border-slate-200">
          {pageRows.map(r => <li key={r.encounterId} className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center">
            <div className="min-w-0 space-y-1.5">
              <p className="flex flex-wrap items-baseline gap-2 text-base">
                <span className="font-semibold text-ink-muted">Chẩn đoán:</span>
                <span className="font-bold text-ink">{diagnosisText(r)}</span>
              </p>
              <div className="flex flex-wrap items-center gap-x-8 gap-y-1 text-sm">
                <p className="flex items-baseline gap-2"><span className="text-xs font-semibold text-ink-muted">Ngày khám:</span><span className="tabular-nums text-ink">{formatDisplayDate(r.appointmentDate)}</span></p>
                <p className="flex items-baseline gap-2"><span className="text-xs font-semibold text-ink-muted">Chuyên khoa:</span><span className="text-ink">{r.specialty}</span></p>
              </div>
            </div>
            <Link href={`/doctor/encounters/${currentId}/history/${r.encounterId}?patientId=${patientId}`}
              className="inline-flex shrink-0 items-center justify-center rounded-lg border border-tint-border bg-tint px-3.5 py-2 text-xs font-semibold text-primary transition-colors hover:bg-tint-border">Xem chi tiết</Link>
          </li>)}
        </ul>
        {filtered.length > PAGE_SIZE && <PaginationBar currentPage={page + 1} totalPages={totalPages} ariaLabel="Phân trang lịch sử khám"
          onPrevious={() => setPage(p => p - 1)} onNext={() => setPage(p => p + 1)} />}
      </>}
  </section>;
}
