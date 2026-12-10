import {ScrollableTable} from '@/src/shared/components/ScrollableTable';
import { StatusBadge } from '@/src/shared/components/StatusBadge';
import {useState} from 'react';
import {DataTablePagination} from '@/src/shared/components/pagination';
import {paginationModel} from '@/src/shared/components/pagination/pagination-model';
import Link from 'next/link';
import {Eye} from 'lucide-react';
import {formatDisplayDate} from '@/src/shared/utils/date-format';
import {type Invoice, money, paymentsHref} from '../payment.types';

export function InvoiceStatus({invoice}: { invoice: Invoice }) {
    return <StatusBadge tone={invoice.status === 'PAID' ? 'success' : invoice.status === 'CANCELLED' ? 'neutral' : 'warning'}>
        {invoice.status === 'PAID' ? 'Đã thanh toán đủ' : invoice.status === 'CANCELLED' ? 'Đã hủy' : 'Chưa thanh toán'}
    </StatusBadge>;
}

const columns = [
    { label: 'Lượt khám', align: '' },
    { label: 'Ngày khám', align: '' },
    { label: 'Khoản thu', align: '' },
    { label: 'Trạng thái', align: '' },
    { label: 'Số tiền phải trả', align: 'text-right' },
    { label: 'Số tiền đã trả', align: 'text-right' },
    { label: 'Thao tác', align: 'text-center' },
];

function groupLabel(group: string) {
    if (group === 'CONSULTATION') return 'Khám bệnh';
    if (group === 'CLS') return 'Cận lâm sàng';
    return 'Thuốc';
}

export function InvoiceTable({invoices, profileId, encounterId, appointmentId, pageIndex, setPageIndex}: {
    pageIndex: number;
    setPageIndex: (index: number) => void;
    invoices: Invoice[];
    profileId: string;
    encounterId?: string;
    appointmentId?: string
}) {
    const [pageSize, setPageSize] = useState(10);
    const page = paginationModel(invoices.length, pageIndex, pageSize);
    if (!invoices.length) return <p role="status"
                                    className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">Không
        có hóa đơn phù hợp.</p>;
    return <><ScrollableTable className="rounded-lg border border-slate-200" stickyActions label="Danh sách hóa đơn" visibleRows={5.5}>
        <table className="w-full min-w-[860px] table-fixed border-collapse text-left text-sm leading-6 text-slate-700">
            <caption className="sr-only">Hóa đơn khám bệnh của hồ sơ đang chọn</caption>
            <colgroup>
                <col />
                <col className="w-[120px]" />
                <col className="w-[160px]" />
                <col className="w-[170px]" />
                <col className="w-[140px]" />
                <col className="w-[140px]" />
                <col className="w-[88px]" />
            </colgroup>
            <thead className="text-xs">
            <tr>{columns.map(column =>
                <th key={column.label} scope="col" className={`px-4 py-3 font-semibold ${column.align}`}>{column.label}</th>)}</tr>
            </thead>
            <tbody>{invoices.slice(page.pageIndex * pageSize, page.to).map(invoice => <tr key={invoice.id}
                                                                                       data-invoice-id={invoice.id}
                                                                                       className="border-b border-slate-100 align-top transition-colors last:border-b-0 hover:bg-tint-border">
                <td className="px-4 py-3.5"><p className="wrap-anywhere text-sm font-medium text-slate-900">{invoice.facility}</p>
                    {invoice.encounterCode && <p className="text-xs text-slate-500">{invoice.encounterCode}</p>}</td>
                <td className="px-4 py-3.5 whitespace-nowrap tabular-nums">{formatDisplayDate(invoice.issuedAt)}</td>
                <td className="px-4 py-3.5">{[...new Set(invoice.lines.map(line => line.group))].map(group =>
                    <p className="text-sm" key={group}>{groupLabel(group)}</p>)}{!invoice.completeBreakdown &&
                    <p className="text-xs text-slate-400">Chi tiết chưa đầy đủ</p>}</td>
                <td className="px-4 py-3.5"><InvoiceStatus invoice={invoice}/></td>
                <td className="px-4 py-3.5 text-right whitespace-nowrap text-sm font-semibold tabular-nums">{money(invoice.status === 'CANCELLED' ? 0 : invoice.total)}</td>
                <td className="px-4 py-3.5 text-right whitespace-nowrap text-sm tabular-nums">{money(invoice.status === 'PAID' ? invoice.total : 0)}</td>
                <td className="px-2 py-1.5 text-center"><Link href={paymentsHref(profileId, {
                    invoice: invoice.id, encounter: encounterId, appointment: appointmentId
                })} title="Xem chi tiết hóa đơn" aria-label={`Xem chi tiết hóa đơn ${invoice.code}`} aria-haspopup="dialog"
                                                                                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-emerald-700 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-600"><Eye
                    aria-hidden="true" className="size-5"/></Link></td>
            </tr>)}</tbody>
        </table>
    </ScrollableTable>
        <DataTablePagination ariaLabel="Phân trang hóa đơn" recordLabel="hóa đơn" totalRecords={invoices.length}
                             pageIndex={page.pageIndex} pageSize={pageSize} onPageChange={setPageIndex}
                             onPageSizeChange={size => {
                                 setPageSize(size);
                                 setPageIndex(0);
                             }}/>
    </>;
}
