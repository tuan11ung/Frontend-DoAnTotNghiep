'use client';

import { useCallback, useRef, useState } from 'react';
import { FileSearch, X } from 'lucide-react';
import { AutoSearchBar } from '@/src/shared/components/AutoSearchBar';
import { DataTablePagination } from '@/src/shared/components/pagination';
import { paginationModel } from '@/src/shared/components/pagination/pagination-model';
import { EncounterCard } from './EncounterCard';
import type { ResultEncounter, ResultPatient } from '../models/types/patient-results.types';
import { normalizeResultSearch } from '../utils/result-format';
import { resultFilter } from './patient-result-styles';

type EncounterFilter = 'ALL' | 'COMPLETED' | 'IN_PROGRESS';

export function EncounterList({ encounters, patient }: { encounters: ResultEncounter[]; patient: ResultPatient }) {
  const [query, setQuery] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [filter, setFilter] = useState<EncounterFilter>('ALL');
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const heading = useRef<HTMLHeadingElement>(null);
  const searchTerm = normalizeResultSearch(appliedQuery);
  const matched = searchTerm ? encounters.filter(encounter =>
    normalizeResultSearch(`${encounter.facilityName} ${encounter.specialty} ${encounter.doctorName}`).includes(searchTerm)) : encounters;
  const completedCount = matched.filter(encounter => encounter.status === 'COMPLETED').length;
  const filtered = filter === 'ALL' ? matched : matched.filter(encounter => encounter.status === filter);
  const page = paginationModel(filtered.length, pageIndex, pageSize);
  const visibleEncounters = filtered.slice(page.pageIndex * page.size, page.to);

  const applySearch = useCallback((value: string) => {
    setAppliedQuery(value);
    setPageIndex(0);
  }, []);

  const filters: { value: EncounterFilter; label: string; count: number }[] = [
    { value: 'ALL', label: 'Tất cả', count: matched.length },
    { value: 'COMPLETED', label: 'Hoàn thành', count: completedCount },
    { value: 'IN_PROGRESS', label: 'Đang thực hiện', count: matched.length - completedCount },
  ];

  return <section aria-labelledby="encounter-list-title" className="space-y-4">
    <header className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="encounter-list-title" ref={heading} tabIndex={-1}
          className="scroll-mt-24 rounded-sm text-sm font-semibold text-slate-800 focus-visible:outline-2 focus-visible:outline-blue-600">Danh sách lần khám</h2>
        {encounters.length > 0 && <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <AutoSearchBar aria-label="Tìm lần khám theo cơ sở, chuyên khoa hoặc bác sĩ" autoComplete="off"
            value={query} appliedValue={appliedQuery} onValueChange={setQuery} onSearch={applySearch}
            placeholder="Tìm cơ sở, chuyên khoa, bác sĩ…" className="w-full sm:w-72" />
          <span role="status" aria-label={`${filtered.length} lần khám phù hợp`}
            className="inline-flex min-h-9 items-center gap-2 rounded border border-slate-200 px-3 text-xs text-slate-500">Tổng số: <strong className="text-sm text-rose-600">{filtered.length}</strong></span>
        </div>}
      </div>
      {encounters.length > 0 && <div role="group" aria-label="Lọc trạng thái lần khám" className="flex flex-wrap gap-2">
        {filters.map(item => <button key={item.value} type="button" aria-pressed={filter === item.value}
          onClick={() => { setFilter(item.value); setPageIndex(0); }}
          className={resultFilter}>
          {item.label} ({item.count})
        </button>)}
      </div>}
    </header>
    {filtered.length > 0 && <>
      <ul className="space-y-3">
        {visibleEncounters.map(encounter => <li key={encounter.id}><EncounterCard encounter={encounter} patient={patient} /></li>)}
      </ul>
      <DataTablePagination className="bg-transparent px-0 sm:px-0" pageIndex={page.pageIndex} pageSize={page.size} totalRecords={page.total}
        ariaLabel="Phân trang danh sách lần khám" recordLabel="lần khám"
        onPageChange={index => { setPageIndex(index); heading.current?.focus(); }}
        onPageSizeChange={size => { setPageSize(size); setPageIndex(0); heading.current?.focus(); }} />
    </>}
    {!filtered.length && <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
      <span className="grid size-10 place-items-center rounded-lg bg-blue-50 text-blue-700"><FileSearch aria-hidden="true" className="size-5" /></span>
      <h3 className="font-semibold text-slate-900">{encounters.length ? 'Không tìm thấy lần khám phù hợp' : 'Chưa có lần khám'}</h3>
      <p className="text-sm leading-6 text-slate-600">{encounters.length ? 'Thử từ khóa khác hoặc đổi bộ lọc trạng thái.' : 'Các lần khám của hồ sơ này sẽ hiển thị tại đây khi có dữ liệu.'}</p>
      {encounters.length > 0 && <button type="button"
        onClick={() => { setQuery(''); applySearch(''); setFilter('ALL'); heading.current?.focus(); }}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-blue-700 hover:underline focus-visible:outline-2 focus-visible:outline-blue-600">
        <X aria-hidden="true" className="size-4" />Xóa tìm kiếm và bộ lọc
      </button>}
    </div>}
  </section>;
}
