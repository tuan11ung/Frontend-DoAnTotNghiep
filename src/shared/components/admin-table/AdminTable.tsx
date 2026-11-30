import { ScrollableTable, type ScrollableTableProps } from '../ScrollableTable';
import './admin-table.css';

/** Opt-in table presentation for administration screens only. */
export function AdminTable({ className = '', compactActions = false, ...props }: ScrollableTableProps & { compactActions?: boolean }) {
  return <ScrollableTable {...props} data-compact-actions={compactActions || undefined} className={`medconnect-admin-table ${className}`} />;
}

export function AdminTableColumns({ widths, fixedLastColumn = false }: { widths: number[]; fixedLastColumn?: boolean }) {
  const last = widths.at(-1) ?? 0;
  const dataWidth = widths.slice(0, -1).reduce((sum, width) => sum + width, 0);
  return <colgroup>{widths.map((width, index) => <col key={index} style={{ width: fixedLastColumn && dataWidth > 0 && index < widths.length - 1 ? `calc(${width / dataWidth * 100}% - ${width / dataWidth * last}px)` : width }} />)}</colgroup>;
}
