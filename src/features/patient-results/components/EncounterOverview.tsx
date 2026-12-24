import Link from 'next/link';
import { ChevronRight, Clock3, FileCheck2 } from 'lucide-react';
import { StatusBadge } from '@/src/shared/components/StatusBadge';
import type { ResultEncounter, ResultDetailHref } from '../models/types/patient-results.types';
import { patientResultsHref } from '../utils/result-format';

/** Số dịch vụ hiện sẵn ở tab Tổng quan; nhiều hơn thì xem ở tab Cận lâm sàng. */
const PREVIEW_LIMIT = 3;
const previewRow = 'flex min-h-12 items-center gap-3 px-2 py-2.5';

export function EncounterOverview({ encounter, href: customHref }: { encounter: ResultEncounter; href?: ResultDetailHref }) {
  const href: ResultDetailHref = customHref ?? (options => patientResultsHref(encounter.patientId, encounter.id, options));
  const total = encounter.services.length;
  const readyCount = encounter.services.filter(service => service.status === 'RESULT_READY').length;
  const cancelled = encounter.cancelledServiceCount ?? 0;
  // Dịch vụ đã có kết quả xếp trước để người xem mở được ngay.
  const preview = [
    ...encounter.services.filter(service => service.status === 'RESULT_READY'),
    ...encounter.services.filter(service => service.status !== 'RESULT_READY'),
  ].slice(0, PREVIEW_LIMIT);
  let listLabel = 'Xem danh sách';
  if (total > preview.length) listLabel = `Xem tất cả ${total} dịch vụ`;

  return <div>
    <div className="flex flex-wrap items-center justify-between gap-x-4">
      <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 className="text-base font-bold text-ink">Kết quả cận lâm sàng</h2>
        {total > 0 && <p className="text-sm font-medium text-ink-muted tabular-nums">
          {readyCount}/{total} dịch vụ đã có kết quả{cancelled > 0 && `, ${cancelled} đã hủy`}
        </p>}
      </div>
      {(total > 0 || cancelled > 0) && <Link href={href({ tab: 'services' })} className="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-primary hover:underline">
        {listLabel}<ChevronRight aria-hidden="true" className="size-4" />
      </Link>}
    </div>
    {total === 0 && <p className="mt-1.5 text-base font-medium text-ink-muted">Chưa có chỉ định cận lâm sàng đang được thực hiện hoặc đã có kết quả.</p>}
    {total > 0 && <ul className="-mx-2 mt-1 divide-y divide-slate-100">
      {preview.map(service => <li key={service.id}>
        {/* Đã có kết quả thì cả dòng là liên kết, khỏi cần một nút to cho mỗi dịch vụ. */}
        {service.status === 'RESULT_READY' && <Link href={href({ tab: 'services', service: service.id })} className={`${previewRow} group hover:bg-tint focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary`}>
          <FileCheck2 aria-hidden="true" className="size-5 shrink-0 text-emerald-700" />
          <span className="min-w-0 flex-1 wrap-anywhere text-base font-medium text-ink">{service.name}</span>
          {/* Cả dòng đã bấm được nên chỉ để mũi tên; chữ dành cho trình đọc màn hình. */}
          <span className="sr-only">Xem kết quả</span>
          <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-primary transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
        </Link>}
        {service.status !== 'RESULT_READY' && <div className={`${previewRow} flex-wrap`}>
          <Clock3 aria-hidden="true" className="size-5 shrink-0 text-ink-muted" />
          <span className="min-w-0 flex-1 basis-40 wrap-anywhere text-base font-medium text-ink">{service.name}</span>
          {service.status === 'AWAITING_RESULT' && <StatusBadge tone="warning">Đang chờ kết quả</StatusBadge>}
          {service.status === 'NOT_STARTED' && <StatusBadge tone="neutral">Chưa thực hiện</StatusBadge>}
        </div>}
      </li>)}
    </ul>}
  </div>;
}
