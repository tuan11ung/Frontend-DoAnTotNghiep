
'use client';

import { useCallback, useEffect, useState } from 'react';
import { Eye, ReceiptText } from 'lucide-react';

import { AdminDetailRow } from '@/src/shared/components/admin-table/AdminDetailRow';
import { AdminTableAction } from '@/src/shared/components/admin-table/AdminTableAction';
import { AdminListPanel, AdminListToolbar } from '@/src/shared/components/admin-table/AdminListPanel';
import { AdminTable, AdminTableColumns } from '@/src/shared/components/admin-table/AdminTable';
import { AdminListFilter } from '@/src/shared/components/admin-table/AdminListFilter';
import { AdminAdvancedFilters } from '@/src/shared/components/admin-table/AdminAdvancedFilters';

import { AutoSearchBar } from '@/src/shared/components/AutoSearchBar';
import { DataTablePagination } from '@/src/shared/components/pagination';
import { formatDisplayDateTime } from '@/src/shared/utils/date-format';

import type { ApiPage } from '@/src/shared/lib/clinical-api';
import { money } from '@/src/features/patient-payments/payment.types';

import type { ReceptionInvoice } from '../api/reception-api';
import { useReceptionData } from '../ReceptionDataProvider';
import { ReceptionInvoiceStatus } from './ReceptionInvoiceStatus';
import { receptionError } from './reception-ui';

const statuses = [
    { value: '', label: 'Tất cả trạng thái' },
    { value: 'UNPAID', label: 'Chưa thanh toán' },
    { value: 'PAID', label: 'Đã thanh toán' },
    { value: 'CANCELLED', label: 'Đã hủy' },
] as const;

const columns = [
    'Bệnh nhân',
    'Trạng thái',
    'Bệnh nhân chi trả',
    'Thời gian tạo khoản thu',
    'Thao tác',
] as const;

type Result = {
    key: string;
    data?: ApiPage<ReceptionInvoice>;
    error?: string;
};

export function ReceptionInvoiceList({
    initialKeyword,
    revision,
    busy,
    selectedId,
    onSelect,
}: {
    initialKeyword: string;
    revision: number;
    busy: boolean;
    selectedId?: number;
    onSelect: (invoiceId: number) => void;
}) {
    const { api } = useReceptionData();

    const [query, setQuery] = useState(initialKeyword);
    const [keyword, setKeyword] = useState(initialKeyword);
    const [status, setStatus] = useState<ReceptionInvoice['status'] | ''>('');
    const [page, setPage] = useState(0);
    const [size, setSize] = useState(20);
    const [refresh, setRefresh] = useState(0);
    const [result, setResult] = useState<Result | null>(null);

    const key = JSON.stringify([
        keyword,
        status,
        page,
        size,
        revision,
        refresh,
    ]);

    const current = result?.key === key ? result : null;
    const loading = current === null;
    const data = current?.data;
    const columnCount = columns.length;

    useEffect(() => {
        const controller = new AbortController();

        api.invoices(keyword, page, {
            size,
            status: status || undefined,
            signal: controller.signal,
        })
            .then(data => {
                if (controller.signal.aborted) return;

                if (page > 0 && page >= Math.max(1, data.totalPages)) {
                    setPage(0);
                    return;
                }

                setResult({ key, data });
            })
            .catch(error => {
                if (!controller.signal.aborted) {
                    setResult({
                        key,
                        error: receptionError(error),
                    });
                }
            });

        return () => controller.abort();
    }, [api, keyword, page, size, status, key]);

    const search = useCallback((nextKeyword: string) => {
        setKeyword(nextKeyword);
        setPage(0);
    }, []);

    return (
        <AdminListPanel
            appointmentListLayout
            title="Danh sách khoản thu"
            headingLevel="h1"
            headingId="reception-invoice-list-title"
            aria-label="Tra cứu khoản thu"
            icon={<ReceiptText className="size-5" />}
            headerContent={
                <AdminListToolbar
                    disabled={busy}
                    compact
                    className="min-w-0 basis-full border-0 bg-transparent p-0 sm:px-0"
                >
                    <AutoSearchBar
                        aria-label="Tìm kiếm khoản thu"
                        placeholder="Tìm theo mã khoản thu, mã lịch hẹn hoặc mã lượt khám"
                        className="min-w-0 flex-1"
                        value={query}
                        appliedValue={keyword}
                        onValueChange={setQuery}
                        onSearch={search}
                        disabled={busy}
                        maxLength={100}
                    />

                    <AdminAdvancedFilters
                        disabled={busy}
                        activeCount={Number(Boolean(status))}
                        onReset={() => {
                            setStatus('');
                            setPage(0);
                        }}
                    >
                        <AdminListFilter
                            floatingResults
                            stackedLabel
                            label="Trạng thái thanh toán"
                            value={status}
                            options={statuses}
                            disabled={busy}
                            onChange={value => {
                                setStatus(value);
                                setPage(0);
                            }}
                        />
                    </AdminAdvancedFilters>
                </AdminListToolbar>
            }
        >
            {current?.error && (
                <div
                    role="alert"
                    className="space-y-2 p-5 text-sm text-rose-700"
                >
                    <p>{current.error}</p>

                    <button
                        type="button"
                        disabled={busy}
                        className="font-semibold underline"
                        onClick={() => setRefresh(value => value + 1)}
                    >
                        Thử tải lại
                    </button>
                </div>
            )}

            <div className="flex min-h-0 min-w-0 flex-1 flex-col px-5 pb-4 sm:px-6">
                <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden border border-slate-200">
                    <AdminTable
                        stickyActions
                        label="Danh sách khoản thu của cơ sở"
                        maxHeight="min(55dvh, 36rem)"
                        className="lg:min-h-32 lg:max-h-none!"
                        aria-busy={loading}
                    >
                        <table className="w-full min-w-[820px] text-left text-sm">
                            <AdminTableColumns
                                fixedLastColumn
                                widths={[220, 160, 160, 200, 80]}
                            />

                            <thead className="text-xs text-slate-500">
                                <tr>
                                    {columns.map(label => (
                                        <th
                                            key={label}
                                            scope="col"
                                            className={`whitespace-nowrap py-3 font-semibold ${
                                                label === 'Thao tác'
                                                    ? 'px-2 text-center'
                                                    : 'px-4'
                                            }`}
                                        >
                                            {label}
                                        </th>
                                    ))}
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-200">
                                {loading && (
                                    <tr>
                                        <td
                                            colSpan={columnCount}
                                            className="p-10 text-center text-slate-500"
                                        >
                                            <span role="status">
                                                Đang tải danh sách khoản thu…
                                            </span>
                                        </td>
                                    </tr>
                                )}

                                {!loading &&
                                    !current?.error &&
                                    !data?.content.length && (
                                        <tr>
                                            <td
                                                colSpan={columnCount}
                                                className="p-10 text-center text-slate-500"
                                            >
                                                <span role="status">
                                                    Không tìm thấy khoản thu phù hợp.
                                                    Vui lòng kiểm tra lại mã hoặc
                                                    bộ lọc trạng thái.
                                                </span>
                                            </td>
                                        </tr>
                                    )}

                                {data?.content.map(invoice => (
                                    <AdminDetailRow
                                        key={invoice.id}
                                        title={`Chi tiết khoản thu ${invoice.invoiceCode}`}
                                        disabled={busy || loading}
                                        onOpen={() => onSelect(invoice.id)}
                                        className={
                                            selectedId === invoice.id
                                                ? 'bg-blue-50'
                                                : 'hover:bg-slate-50'
                                        }
                                    >
                                        {/* Bệnh nhân */}
                                        <td className="min-w-40 max-w-56 px-4 py-4 [overflow-wrap:anywhere]">
                                            <p className="font-semibold">
                                                {invoice.patientName?.trim() || '-'}
                                            </p>

                                            {invoice.patientCode && (
                                                <p className="mt-1 text-xs text-slate-500">
                                                    {invoice.patientCode}
                                                </p>
                                            )}
                                        </td>

                                        {/* Trạng thái */}
                                        <td className="px-4 py-4">
                                            <ReceptionInvoiceStatus
                                                invoice={invoice}
                                            />
                                        </td>

                                        {/* Bệnh nhân chi trả */}
                                        <td className="whitespace-nowrap px-4 py-4 text-left font-semibold tabular-nums">
                                            {invoice.totalAmount == null
                                                ? '-'
                                                : money(invoice.totalAmount)}
                                        </td>

                                        {/* Thời gian tạo khoản thu */}
                                        <td className="whitespace-nowrap px-4 py-4 tabular-nums">
                                            {invoice.createdAt
                                                ? formatDisplayDateTime(invoice.createdAt)
                                                    .replace(
                                                        /^(\d{2}\/\d{2}\/\d{4})\s+(\d{2}:\d{2})$/,
                                                        '$2 $1'
                                                    )
                                                : '-'}
                                        </td>

                                        {/* Thao tác */}
                                        <td className="px-3 py-4 text-center align-middle">
                                            <AdminTableAction
                                                label="Xem chi tiết"
                                                id={`reception-invoice-open-${invoice.id}`}
                                                icon={<Eye />}
                                                disabled={busy}
                                                aria-haspopup="dialog"
                                                onClick={() =>
                                                    onSelect(invoice.id)
                                                }
                                            />
                                        </td>
                                    </AdminDetailRow>
                                ))}
                            </tbody>
                        </table>
                    </AdminTable>
                </div>

                {data && (
                    <DataTablePagination
                        pageIndex={page}
                        pageSize={size}
                        totalRecords={data.totalElements}
                        disabled={busy || loading}
                        onPageChange={setPage}
                        onPageSizeChange={value => {
                            setSize(value);
                            setPage(0);
                        }}
                        recordLabel="khoản thu"
                        ariaLabel="Phân trang khoản thu"
                        className="mt-4 rounded-none border-t-0 px-0! py-0!"
                    />
                )}
            </div>
        </AdminListPanel>
    );
}
