import { ScrollableTable, type ScrollableTableProps } from '../ScrollableTable';
import './admin-table.css';

/** Opt-in table presentation for administration screens only. */
export function AdminTable({ className = '', ...props }: ScrollableTableProps) {
  return <ScrollableTable {...props} className={`medconnect-admin-table ${className}`} />;
}

export function AdminTableColumns({ widths }: { widths: number[] }) {
  return <colgroup>{widths.map((width, index) => <col key={index} style={{ width }} />)}</colgroup>;
}
