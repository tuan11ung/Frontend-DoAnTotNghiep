'use client';

import { useCallback, useRef, useState } from 'react';
import { FileSearch, X } from 'lucide-react';
import { UnderlineTabs } from '@/src/shared/components/UnderlineTabs';
import { GROUP_TITLE, BODY_TEXT } from '@/src/shared/styles/public-typography';
import { AutoSearchBar } from '@/src/shared/components/AutoSearchBar';
import { DataTablePagination } from '@/src/shared/components/pagination';
import { paginationModel } from '@/src/shared/components/pagination/pagination-model';
import { PatientEncounterCard } from './PatientEncounterCard';
import type { ResultEncounter } from '../models/types/patient-results.types';
import { normalizeResultSearch } from '../utils/result-format';

type EncounterFilter = 'ALL' | 'COMPLETED' | 'IN_PROGRESS';

const SMALLEST_PAGE_SIZE = 10;


export function EncounterList({ encounters }: { encounters: ResultEncounter[] }) {
  const [query, setQuery] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [filter, setFilter] = useState<EncounterFilter>('ALL');
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(SMALLEST_PAGE_SIZE);
  const heading = useRef<HTMLHeadingElement>(null);
  const searchTerm = normalizeResultSearch(appliedQuery);
  const matched = searchTerm ? encounters.filter(encounter =>
    normalizeResultSearch(`${encounter.facilityName} ${encounter.specialty} ${encounter.doctorName}`).includes(searchTerm)) : encounters;
  const filtered = filter === 'ALL' ? matched : matched.filter(encounter => encounter.status === filter);
  const page = paginationModel(filtered.length, pageIndex, pageSize);
  const visibleEncounters = filtered.slice(page.pageIndex * page.size, page.to);

  // Số đếm trên tab tính theo kết quả tìm kiếm hiện tại.
  const tabs: { id: EncounterFilter; label: string; count: number }[] = [
    { id: 'ALL', label: 'Tất cả', count: matched.length },
    { id: 'COMPLETED', label: 'Hoàn thành', count: matched.filter(encounter => encounter.status === 'COMPLETED').length },
    { id: 'IN_PROGRESS', label: 'Đang thực hiện', count: matched.filter(encounter => encounter.status === 'IN_PROGRESS').length },
  ];

  const applySearch = useCallback((value: string) => {
    setAppliedQuery(value);
    setPageIndex(0);
  }, []);

  let emptyTitle = 'Chưa có lần khám';
  let emptyText = 'Các lần khám của hồ sơ này sẽ hiển thị tại đây khi có dữ liệu.';
  if (encounters.length > 0) {
    emptyTitle = 'Không tìm thấy lần khám phù hợp';
    emptyText = 'Thử từ khóa khác hoặc đổi trạng thái.';
  }

  return <section aria-labelledby="encounter-list-title" className="space-y-4 rounded-lg border border-slate-300 bg-white p-4 shadow-sm sm:p-6">
    <h2 id="encounter-list-title" ref={heading} tabIndex={-1} className="sr-only">Danh sách lần khám</h2>
    <div className="border-b border-slate-200">
      <UnderlineTabs compact ariaLabel="Lọc lần khám theo trạng thái" items={tabs} current={filter}
        onSelect={value => { setFilter(value); setPageIndex(0); }} />
    </div>
    <AutoSearchBar aria-label="Tìm lần khám theo cơ sở, chuyên khoa hoặc bác sĩ" autoComplete="off"
      value={query} appliedValue={appliedQuery} onValueChange={setQuery} onSearch={applySearch}
      placeholder="Tìm cơ sở, chuyên khoa, bác sĩ…" className="w-full" />
    <p role="status" className="sr-only">{filtered.length} lần khám</p>
    {filtered.length > 0 && <>
      <ul className="divide-y divide-slate-200">
        {visibleEncounters.map(encounter => <li key={encounter.id}><PatientEncounterCard encounter={encounter} /></li>)}
      </ul>
      {/* Danh sách vừa một trang nhỏ nhất thì không cần thanh phân trang. */}
      {filtered.length > SMALLEST_PAGE_SIZE && <DataTablePagination className="bg-transparent px-0 sm:px-0 [&_[aria-current=page]]:border-navy! [&_[aria-current=page]]:bg-navy!" pageIndex={page.pageIndex} pageSize={page.size} totalRecords={page.total}
        ariaLabel="Phân trang danh sách lần khám" recordLabel="lần khám"
        onPageChange={index => { setPageIndex(index); heading.current?.focus(); }}
        onPageSizeChange={size => { setPageSize(size); setPageIndex(0); heading.current?.focus(); }} />}
    </>}
    {!filtered.length && <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
      <span className="mb-2 grid size-16 place-items-center rounded-full bg-tint text-primary"><FileSearch aria-hidden="true" className="size-8" /></span>
      <h3 className={GROUP_TITLE}>{emptyTitle}</h3>
      <p className={BODY_TEXT}>{emptyText}</p>
      {encounters.length > 0 && <button type="button"
        onClick={() => { setQuery(''); applySearch(''); setFilter('ALL'); heading.current?.focus(); }}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary">
        <X aria-hidden="true" className="size-4" />Xóa tìm kiếm và bộ lọc
      </button>}
    </div>}
  </section>;
}
