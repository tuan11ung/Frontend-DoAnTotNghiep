'use client';

import Link from 'next/link';
import { ChevronRight, FileCheck2, FlaskConical, MapPin, RefreshCw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { watchExamQueue } from '@/src/shared/lib/exam-queue-events';
import { DataTablePagination } from '@/src/shared/components/pagination';
import { ScrollableTable } from '@/src/shared/components/ScrollableTable';
import { CareCostBreakdown } from '@/src/shared/components/CareCostBreakdown';
import { StatusBadge } from '@/src/shared/components/StatusBadge';
import { paymentsHref } from '@/src/features/patient-payments/payment.types';
import type { OrderedService } from '@/src/features/technician-queue/technician-api.types';
import { loadAllPatientOrders, loadPatientOrders } from '../api/patient-results-api';
import { formatResultDate, patientResultsHref } from '../utils/result-format';
import { GROUP_TITLE } from '@/src/shared/styles/public-typography';
import { resultFilter, resultPanel, resultRefresh } from './patient-result-styles';

const statuses = {
  ORDERED: { label: 'Chưa thực hiện', tone: 'neutral' },
  IN_PROGRESS: { label: 'Đang thực hiện', tone: 'info' },
  WAITING_RESULT: { label: 'Đang chờ kết quả', tone: 'warning' },
  COMPLETED: { label: 'Đã có kết quả', tone: 'success' },
  CANCELLED: { label: 'Đã hủy', tone: 'neutral' },
} as const;
const filters = [
  { id: 'ALL', label: 'Tất cả' },
  { id: 'WAITING_RESULT', label: statuses.WAITING_RESULT.label },
  { id: 'COMPLETED', label: statuses.COMPLETED.label },
  { id: 'CANCELLED', label: statuses.CANCELLED.label },
] as const;
type Filter = typeof filters[number]['id'];

/**
 * Bác sĩ xem lại ca khám cũ: danh sách đã tải sẵn bằng API bác sĩ (không gọi API bệnh nhân),
 * link phiếu kết quả trỏ về trang bác sĩ và không hiện phần thanh toán.
 */
export interface DoctorOrdersView {
  orders: OrderedService[];
  resultHref: (serviceId: string) => string;
}

function ServiceRow({ order, tracking, profileScope, doctorView }: {
  order: OrderedService; tracking: boolean; profileScope: boolean; doctorView?: DoctorOrdersView;
}) {
  const state = statuses[order.status];
  const cancelled = order.status === 'CANCELLED';
  const completed = order.status === 'COMPLETED';
  const unpaid = order.paymentStatus === 'UNPAID';
  const invoiceCancelled = order.paymentStatus === 'CANCELLED';
  const room = [order.roomName, order.roomLocation].filter(Boolean).join(' · ');
  const location = !cancelled && !completed && !unpaid && !invoiceCancelled
    ? room || (order.paymentStatus === 'PAID' && order.status === 'ORDERED' ? 'Đang chờ phân phòng' : null)
    : null;
  let billingNote = '';
  if (invoiceCancelled) {
    billingNote = 'Hóa đơn đã hủy';
  } else if (cancelled) {
    if (order.paymentStatus === 'PAID') billingNote = 'Đã thanh toán';
  } else if (!completed) {
    if (order.paymentStatus === 'FEE_PENDING') billingNote = 'Chưa xác định phí';
    else if (order.paymentStatus === 'NOT_BILLED') billingNote = 'Chưa có hóa đơn';
  }

  // Phần thanh toán chỉ dành cho người bệnh.
  const forPatient = doctorView === undefined;
  if (!forPatient) billingNote = '';

  // Icon ở đầu dòng cho biết trạng thái.
  let icon = <FlaskConical aria-hidden="true" className="size-5" />;
  let iconTone = 'bg-slate-100 text-slate-500';
  if (completed) {
    icon = <FileCheck2 aria-hidden="true" className="size-5" />;
    iconTone = 'bg-emerald-50 text-emerald-700';
  } else if (order.status === 'WAITING_RESULT' || order.status === 'IN_PROGRESS') {
    iconTone = 'bg-amber-50 text-amber-700';
  }
  const iconBox = <span className={`grid size-10 shrink-0 place-items-center rounded-lg ${iconTone}`}>{icon}</span>;

  let nameColor = 'text-ink';
  if (cancelled) nameColor = 'text-ink-muted';
  const name = <h3 className={`wrap-anywhere text-base font-semibold leading-6 ${nameColor}`}>{order.serviceName}</h3>;

  // Có kết quả thì ngày quan trọng là ngày có kết quả; ngày chỉ định chỉ ghi thêm khi khác ngày đó.
  let resultDate = '';
  if (completed && order.completedDate) resultDate = formatResultDate(order.completedDate);
  const orderedDate = formatResultDate(order.orderedDate);
  const dates = <div className="mt-1 flex flex-wrap gap-x-5 text-sm leading-6 text-ink-muted">
    {orderedDate !== resultDate && <p>Chỉ định ngày <time dateTime={order.orderedDate} className="font-medium text-ink">{orderedDate}</time></p>}
    {resultDate && <p>Có kết quả ngày <time dateTime={order.completedDate ?? undefined} className="font-medium text-ink">{resultDate}</time></p>}
    {billingNote && <p>{billingNote}</p>}
  </div>;

  const row = 'flex min-w-0 items-start gap-3 px-4 py-3 sm:gap-4 sm:px-6';

  // Đã có kết quả: cả dòng là liên kết mở phiếu, không lặp lại trạng thái bằng nhãn.
  if (completed) {
    let resultLink = patientResultsHref(String(order.patientId), String(order.encounterId), {
      tab: 'services', service: String(order.id), view: tracking ? 'services' : undefined, scope: profileScope ? 'profile' : undefined,
    });
    if (doctorView) resultLink = doctorView.resultHref(String(order.id));
    return <li>
      <Link className={`${row} group hover:bg-tint focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary`}
        href={resultLink}>
        {iconBox}
        <div className="min-w-0 flex-1">
          <span className="sr-only">Đã có kết quả: </span>
          {name}
          {dates}
        </div>
        <span className="flex shrink-0 items-center gap-1 self-center text-sm font-bold text-primary">
          <span className="group-hover:underline max-sm:sr-only">Xem kết quả</span>
          <ChevronRight aria-hidden="true" className="size-4" />
        </span>
      </Link>
    </li>;
  }

  return <li className={row}>
    {iconBox}
    {/* Trạng thái luôn ở cột phải; màn hẹp thì xuống dưới nội dung. */}
    <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
      <div className="min-w-0 flex-1">
        {name}
        {dates}
        {forPatient && !cancelled && unpaid && <p className="mt-1 text-sm text-ink-muted">Cần thanh toán đợt chỉ định trước khi thực hiện.</p>}
        {location && <p className="mt-1 flex items-start gap-2 text-sm leading-6 text-ink">
          <MapPin aria-hidden="true" className="mt-1 size-4 shrink-0 text-primary" />
          <span className="wrap-anywhere">{room ? <><strong>Nơi thực hiện:</strong> {location}</> : location}</span>
        </p>}
        {forPatient && !cancelled && !invoiceCancelled && unpaid && order.insuranceDiscountPercent === 80 && <details className="mt-1 text-sm text-ink-muted">
          <summary className="w-fit py-1 font-semibold text-primary">Chi tiết chi phí dịch vụ</summary>
          <CareCostBreakdown cost={{ ...order, price: order.detailedPrice }} />
        </details>}
      </div>
      <div className="shrink-0 self-start sm:self-center">
        <StatusBadge tone={state?.tone ?? 'neutral'} wrap>{state?.label ?? order.statusLabel}</StatusBadge>
      </div>
    </div>
  </li>;
}

export function PatientClsOrders({ patientId, encounterId, tracking = false, doctorView }: {
  patientId: number; encounterId?: number; tracking?: boolean; doctorView?: DoctorOrdersView;
}) {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [filter, setFilter] = useState<Filter>('ALL');
  const [revision, setRevision] = useState(0);
  const [snapshot, setSnapshot] = useState<{ key: string; orders: OrderedService[]; total: number; filtered: boolean } | null>(null);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);
  const scrollRegion = useRef<HTMLDivElement>(null);
  const filtered = filter !== 'ALL';
  const requestPage = filtered ? 0 : page;
  const requestSize = filtered ? 100 : pageSize;
  const key = `${patientId}:${encounterId}:${filtered}:${requestPage}:${requestSize}`;
  let data = snapshot?.key === key ? snapshot : null;
  // Đã có sẵn toàn bộ danh sách thì lọc và phân trang ngay tại đây, không cần tải thêm.
  const preloaded = doctorView !== undefined;
  if (doctorView) data = { key, orders: doctorView.orders, total: doctorView.orders.length, filtered: true };

  useEffect(() => {
    if (preloaded) return;
    return watchExamQueue({ kind: 'patient' }, async signal => {
    try {
      if (filtered) {
        const orders = await loadAllPatientOrders(patientId, encounterId, signal);
        if (signal.aborted) return;
        setSnapshot({ key, orders, total: orders.length, filtered: true });
      } else {
        const result = await loadPatientOrders(patientId, encounterId, requestPage, requestSize, signal);
        if (signal.aborted) return;
        if (requestPage > 0 && requestPage >= result.totalPages) {
          setPage(Math.max(0, result.totalPages - 1));
          return;
        }
        setSnapshot({ key, orders: result.content, total: result.totalElements, filtered: false });
      }
      setError('');
    } catch (cause) {
      if (!signal.aborted) {
        setSnapshot(null);
        setError(cause instanceof Error ? cause.message : 'Không thể tải dịch vụ cận lâm sàng.');
        throw cause;
      }
    } finally {
      if (!signal.aborted) setUpdating(false);
    }
    });
  }, [patientId, encounterId, filtered, requestPage, requestSize, revision, key, preloaded]);

  function refresh() {
    setError('');
    setUpdating(true);
    setRevision(value => value + 1);
  }

  // Danh sách tải sẵn chứa mọi trạng thái nên bộ lọc "Tất cả" cũng phải tự cắt trang.
  let filteredOrders = filtered ? data?.orders.filter(order => order.status === filter) : undefined;
  if (doctorView && !filtered) filteredOrders = doctorView.orders;
  const total = filteredOrders?.length ?? data?.total ?? 0;
  const paginationTotal = !filtered && snapshot?.filtered === false ? snapshot.total : total;
  const currentPage = filtered || preloaded ? Math.min(page, Math.max(0, Math.ceil(total / pageSize) - 1)) : page;
  useEffect(() => {
    scrollRegion.current?.scrollTo({ top: 0 });
  }, [currentPage, pageSize, filter]);

  const visibleOrders = filteredOrders ? filteredOrders.slice(currentPage * pageSize, (currentPage + 1) * pageSize) : data?.orders ?? [];
  const batches = new Map<string, OrderedService[]>();
  for (const order of visibleOrders) {
    const batch = order.invoiceId ? `invoice:${order.invoiceId}` : `order:${order.id}`;
    const rows = batches.get(batch);
    if (rows) rows.push(order);
    else batches.set(batch, [order]);
  }

  return <section aria-labelledby="patient-orders-heading" className={tracking ? 'space-y-3' : undefined}>
    <header className={tracking ? '' : 'border-b border-slate-200 px-4 py-4 sm:px-6'}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <h2 id="patient-orders-heading" className={tracking ? 'text-xl font-bold text-ink sm:text-2xl' : GROUP_TITLE}>Danh sách dịch vụ</h2>
          {data && tracking && <p role="status" className="text-sm text-ink-muted">({total})</p>}
          {data && !tracking && <p role="status" className="min-w-6 self-center rounded-full bg-tint px-2 text-center text-xs leading-6 font-bold text-primary tabular-nums">
            {total}<span className="sr-only"> dịch vụ</span>
          </p>}
        </div>
        {tracking && <button type="button" onClick={refresh} disabled={updating || (!data && !error)} className={resultRefresh}>
          <RefreshCw aria-hidden="true" className={`size-4 ${updating ? 'motion-safe:animate-spin' : ''}`} />
          {updating ? 'Đang tải…' : 'Làm mới'}
        </button>}
      </div>
      <div role="group" aria-label="Lọc trạng thái dịch vụ" className="mt-3 flex flex-wrap gap-2">
        {filters.map(item => <button key={item.id} type="button" aria-pressed={filter === item.id}
          onClick={() => {
            if (item.id === filter) return;
            setFilter(item.id);
            setPage(0);
            setError('');
            setUpdating(false);
          }}
          className={resultFilter}>{item.label}</button>)}
      </div>
    </header>
    {error && <div role="alert" className="px-4 py-4 text-sm text-rose-800 sm:px-6">
      {error} <button type="button" onClick={refresh} className="ml-2 min-h-11 font-semibold text-primary underline">Thử lại</button>
    </div>}
    {!data && !error && <p role="status" className="px-4 py-6 text-sm text-ink-muted sm:px-6">Đang tải dịch vụ cận lâm sàng…</p>}
    {data && total === 0 && <p role="status" className="px-4 py-4 text-sm text-ink-muted sm:px-6">{filtered
      ? 'Không có dịch vụ ở trạng thái đã chọn.'
      : `Chưa có chỉ định cận lâm sàng ${encounterId ? 'cho lần khám này' : 'cho hồ sơ này'}.`}</p>}
    {visibleOrders.length > 0 && <ScrollableTable ref={scrollRegion} label="Danh sách dịch vụ cận lâm sàng" stickyHeader={false}
      className={tracking ? resultPanel : undefined}>
      {[...batches.entries()].map(([batch, orders]) => {
        const payable = orders.find(order => order.invoiceId && order.paymentStatus === 'UNPAID' && order.status !== 'CANCELLED' && order.status !== 'COMPLETED');
        return <div key={batch} className="border-b border-slate-100 last:border-b-0">
          <ul className="divide-y divide-slate-100">
            {orders.map(order => <ServiceRow key={order.id} order={order} tracking={tracking} profileScope={tracking && encounterId === undefined} doctorView={doctorView} />)}
          </ul>
          {!preloaded && payable && <div className="px-4 pb-4 sm:px-6">
            <Link className="inline-flex min-h-11 items-center rounded-lg bg-navy px-3 text-sm font-bold text-white hover:bg-primary-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              href={paymentsHref(String(patientId), { invoice: String(payable.invoiceId) })}>
              Xem hóa đơn đợt chỉ định
            </Link>
          </div>}
        </div>;
      })}
    </ScrollableTable>}
    {paginationTotal > 0 && <DataTablePagination pageIndex={currentPage} pageSize={pageSize} totalRecords={paginationTotal}
      className={tracking ? 'bg-transparent px-0 sm:px-0' : undefined}
      disabled={updating || !data} recordLabel="dịch vụ" ariaLabel="Phân trang dịch vụ cận lâm sàng" onPageChange={setPage}
      onPageSizeChange={size => { setPage(0); setPageSize(size); }} />}
  </section>;
}
