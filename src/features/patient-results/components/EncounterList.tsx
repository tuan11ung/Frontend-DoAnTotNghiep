'use client';

import { useCallback, useRef, useState } from 'react';
import { FileSearch, X } from 'lucide-react';
import { GROUP_TITLE, BODY_TEXT } from '@/src/shared/styles/public-typography';
import { AutoSearchBar } from '@/src/shared/components/AutoSearchBar';
import { DateInput, dateInputIso } from '@/src/shared/components/DateInput';
import { AdminListToolbar } from '@/src/shared/components/admin-table/AdminListPanel';
import { AdminListFilter } from '@/src/shared/components/admin-table/AdminListFilter';
import { AdminAdvancedFilters } from '@/src/shared/components/admin-table/AdminAdvancedFilters';
import { DataTablePagination } from '@/src/shared/components/pagination';
import { paginationModel } from '@/src/shared/components/pagination/pagination-model';
import type { EncounterDiagnosis } from '@/src/features/doctor-consultation/api/consultation-api';
import { PatientEncounterCard } from './PatientEncounterCard';
import { UNKNOWN_SPECIALTY, useEncounterListExtras } from '../api/use-encounter-list-extras';
import type { ResultEncounter } from '../models/types/patient-results.types';
import { normalizeResultSearch } from '../utils/result-format';

type StatusFilter = 'ALL' | 'COMPLETED' | 'IN_PROGRESS';

const DEFAULT_PAGE_SIZE = 10;
const PAGE_SIZE_OPTIONS = [5, 10, 20];
const statusOptions: { value: StatusFilter; label: string }[] = [
  { value: 'ALL', label: 'Tất cả trạng thái' },
  { value: 'COMPLETED', label: 'Hoàn thành' },
  { value: 'IN_PROGRESS', label: 'Đang thực hiện' },
];

/** "Tên bệnh (mã ICD); ..." giống màn lịch sử khám của bác sĩ. */
function diagnosisText(diagnoses: EncounterDiagnosis[]): string {
  const parts: string[] = [];
  for (const item of diagnoses) {
    const name = item.diagnosisText || item.icd10Name || '';
    if (item.icd10Code && name) parts.push(`${name} (${item.icd10Code})`);
    else if (name) parts.push(name);
    else if (item.icd10Code) parts.push(item.icd10Code);
  }
  if (parts.length === 0) return 'Chưa có chẩn đoán';
  return parts.join('; ');
}

export function EncounterList({ patientId, encounters }: { patientId: number; encounters: ResultEncounter[] }) {
  const [query, setQuery] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [dateText, setDateText] = useState('');
  const [status, setStatus] = useState<StatusFilter>('ALL');
  const [facility, setFacility] = useState('');
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const heading = useRef<HTMLHeadingElement>(null);
  const extras = useEncounterListExtras(patientId, encounters);

  const searchTerm = normalizeResultSearch(appliedQuery);
  const dateIso = dateInputIso(dateText);
  const dateInvalid = dateText !== '' && dateIso === '';

  function diagnosisOf(encounter: ResultEncounter): string | undefined {
    const diagnoses = extras.diagnoses[encounter.id];
    if (!diagnoses) return undefined;
    return diagnosisText(diagnoses);
  }

  function matches(encounter: ResultEncounter): boolean {
    if (status !== 'ALL' && encounter.status !== status) return false;
    if (facility !== '' && encounter.facilityName !== facility) return false;
    if (specialty !== '' && extras.specialties[encounter.id] !== specialty) return false;
    if (dateIso !== '' && encounter.visitDate.slice(0, 10) !== dateIso) return false;
    if (searchTerm === '') return true;
    const text = `${diagnosisOf(encounter) || ''} ${extras.specialties[encounter.id] || ''} ${encounter.facilityName} ${encounter.doctorName}`;
    return normalizeResultSearch(text).includes(searchTerm);
  }

  const filtered = encounters.filter(matches);
  const page = paginationModel(filtered.length, pageIndex, pageSize);
  const visibleEncounters = filtered.slice(page.pageIndex * page.size, page.to);

  const specialtyNames = [...new Set(Object.values(extras.specialties))].filter(name => name !== UNKNOWN_SPECIALTY).sort();
  const specialtyOptions = [{ value: '', label: 'Tất cả chuyên khoa' }, ...specialtyNames.map(name => ({ value: name, label: name }))];
  const facilityNames = [...new Set(encounters.map(encounter => encounter.facilityName))];
  const facilityOptions = [{ value: '', label: 'Tất cả cơ sở' }, ...facilityNames.map(name => ({ value: name, label: name }))];
  const advancedFilterCount = Number(status !== 'ALL') + Number(facility !== '');

  const applySearch = useCallback((value: string) => {
    setAppliedQuery(value);
    setPageIndex(0);
  }, []);

  function clearFilters() {
    setQuery('');
    applySearch('');
    setSpecialty('');
    setDateText('');
    setStatus('ALL');
    setFacility('');
    heading.current?.focus();
  }

  let emptyTitle = 'Chưa có lần khám';
  let emptyText = 'Các lần khám của hồ sơ này sẽ hiển thị tại đây khi có dữ liệu.';
  if (encounters.length > 0) {
    emptyTitle = 'Không tìm thấy lần khám phù hợp';
    emptyText = 'Thử từ khóa khác hoặc đổi bộ lọc.';
  }

  return <section aria-labelledby="encounter-list-title" className="min-w-0 space-y-4 rounded-lg border border-slate-300 bg-white p-4 shadow-sm sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 id="encounter-list-title" ref={heading} tabIndex={-1}
        className="relative inline-block pb-2 text-lg font-bold text-ink outline-none after:absolute after:bottom-0 after:left-0 after:h-[3px] after:w-16 after:rounded-full after:bg-danger/80 after:content-['']">Các lần khám</h2>
      <p role="status" className="text-sm font-semibold text-ink-muted tabular-nums">{filtered.length} lượt khám</p>
    </div>
    <AdminListToolbar compact className="min-w-0 basis-full border-0 bg-transparent p-0 sm:px-0">
      <AutoSearchBar aria-label="Tìm theo chẩn đoán, chuyên khoa, cơ sở hoặc bác sĩ" autoComplete="off" placeholder="Tìm theo chẩn đoán hoặc chuyên khoa…"
        className="min-w-56 flex-1" value={query} appliedValue={appliedQuery} onValueChange={setQuery} onSearch={applySearch} maxLength={255} />
      <div className="w-52 max-w-full shrink-0">
        <AdminListFilter floatingResults compact allValue="" label="Chuyên khoa" value={specialty} options={specialtyOptions}
          onChange={value => { setSpecialty(value); setPageIndex(0); }} />
      </div>
      <div className="w-40 shrink-0">
        <label htmlFor="encounter-date" className="sr-only">Ngày khám</label>
        <DateInput id="encounter-date" value={dateText} required={false} pickerBelowField onChange={value => { setDateText(value); setPageIndex(0); }}
          className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-3 pr-11 text-sm font-medium text-slate-800 hover:border-slate-400 focus-visible:outline-2 focus-visible:outline-primary-pressed"
          invalid={dateInvalid} describedBy={dateInvalid ? 'encounter-date-error' : undefined} />
      </div>
      <AdminAdvancedFilters activeCount={advancedFilterCount} onReset={() => { setStatus('ALL'); setFacility(''); setPageIndex(0); }}>
        <AdminListFilter floatingResults stackedLabel allValue="ALL" label="Trạng thái" value={status} options={statusOptions}
          onChange={value => { setStatus(value); setPageIndex(0); }} />
        <AdminListFilter floatingResults stackedLabel label="Cơ sở" value={facility} options={facilityOptions}
          onChange={value => { setFacility(value); setPageIndex(0); }} />
      </AdminAdvancedFilters>
      {dateInvalid && <p id="encounter-date-error" role="status" className="basis-full text-xs text-red-700">Nhập ngày hợp lệ theo định dạng DD/MM/YYYY.</p>}
    </AdminListToolbar>
    {filtered.length > 0 && <>
      <ul className="divide-y divide-slate-200 border-t border-slate-200">
        {visibleEncounters.map(encounter => <li key={encounter.id}>
          <PatientEncounterCard encounter={encounter} diagnosis={diagnosisOf(encounter)} specialty={extras.specialties[encounter.id]} />
        </li>)}
      </ul>
      <DataTablePagination className="px-0! pb-0!" pageSizeOptions={PAGE_SIZE_OPTIONS} pageIndex={page.pageIndex} pageSize={page.size} totalRecords={page.total}
        ariaLabel="Phân trang danh sách lần khám" recordLabel="lần khám"
        onPageChange={index => { setPageIndex(index); heading.current?.focus(); }}
        onPageSizeChange={size => { setPageSize(size); setPageIndex(0); heading.current?.focus(); }} />
    </>}
    {!filtered.length && <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
      <span className="mb-2 grid size-16 place-items-center rounded-full bg-tint text-primary"><FileSearch aria-hidden="true" className="size-8" /></span>
      <h3 className={GROUP_TITLE}>{emptyTitle}</h3>
      <p className={BODY_TEXT}>{emptyText}</p>
      {encounters.length > 0 && <button type="button" onClick={clearFilters}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary">
        <X aria-hidden="true" className="size-4" />Xóa tìm kiếm và bộ lọc
      </button>}
    </div>}
  </section>;
}
