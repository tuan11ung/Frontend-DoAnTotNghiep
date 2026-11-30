'use client';

import { Pencil, Trash2 } from 'lucide-react';
import { AdminTableAction } from '@/src/shared/components/admin-table/AdminTableAction';
import type { RankItem } from '../types';

export function RankActions({ onEdit, onDelete }: { rank: RankItem; onEdit: () => void; onDelete?: () => void }) {
  return <div className="flex items-center justify-end gap-2">
    <AdminTableAction label="Chỉnh sửa"  icon={<Pencil />} onClick={onEdit} />
    <AdminTableAction label="Xóa"  icon={<Trash2 />} tone="danger" disabled={!onDelete} onClick={onDelete} />
  </div>;
}
