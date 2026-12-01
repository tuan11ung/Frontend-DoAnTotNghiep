'use client';

import { AdminListLoadError } from '@/src/shared/components/admin-table/AdminListLoadError';
import { resourceDetailFields } from './resource-detail-fields';

import { AdminDetailRow } from '@/src/shared/components/admin-table/AdminDetailRow';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AutoSearchBar } from '@/src/shared/components/AutoSearchBar';
import { AddButton } from '@/src/shared/components/AddButton';
import { AdminTableAction } from '@/src/shared/components/admin-table/AdminTableAction';
import { AdminAdvancedFilters } from '@/src/shared/components/admin-table/AdminAdvancedFilters';
import { AdminListFilter } from '@/src/shared/components/admin-table/AdminListFilter';
import { AdminListPanel, AdminListToolbar } from '@/src/shared/components/admin-table/AdminListPanel';
import { AdminTable as ScrollableTable, AdminTableColumns } from '@/src/shared/components/admin-table/AdminTable';
import { AdminTableText } from '@/src/shared/components/admin-table/AdminTableText';
import { searchResourcePage } from '../api/resource-search';
import type { PageResponse } from '../api/admin-api-client';
import { DataTablePagination } from '@/src/shared/components/pagination';
import { paginationModel } from '@/src/shared/components/pagination/pagination-model';
import {
  BadgeDollarSign,
  Building2,
  DoorOpen,
  Pencil,
  PauseCircle,
  PlayCircle,
  Search,
  Stethoscope,
  UsersRound,
} from 'lucide-react';
import {
  DEPARTMENT_TYPE_LABELS,
  ROOM_TYPE_LABELS,
  SERVICE_ROOM_TYPE_LABELS,
  STAFF_ROLE_LABELS,
} from '../data/facility-admin-data';
import type {
  AdminEntity,
  Department,
  EntityKind,
  MedicalService,
  Room,
  Specialty,
  StaffAccount,
  StaffRole,
} from '../types';

interface ResourceListViewProps {
  kind: EntityKind;
  items: AdminEntity[];
  departments: Department[];
  specialties: Specialty[];
  staff: StaffAccount[];
  defaultSlotMinutes?: number;
  onAdd: (kind: EntityKind) => void;
  onEdit: (kind: EntityKind, id: number) => void;
  onToggle: (kind: EntityKind, id: number) => Promise<void>;
}

const SECTION_META = {
  department: {
    title: 'Quản lý khoa',
    subtitle: 'Quản lý đơn vị chuyên môn cấp một của cơ sở y tế.',
    addLabel: 'Thêm khoa',
    search: 'Tìm theo mã hoặc tên khoa',
    icon: Building2,
  },
  specialty: {
    title: 'Quản lý chuyên khoa',
    subtitle: 'Cấu hình chuyên môn bệnh nhân có thể lựa chọn khi đặt lịch.',
    addLabel: 'Thêm chuyên khoa',
    search: 'Tìm theo mã hoặc tên chuyên khoa',
    icon: Stethoscope,
  },
  room: {
    title: 'Quản lý phòng',
    subtitle: 'Quản lý phòng khám, phòng cận lâm sàng và năng lực tiếp nhận.',
    addLabel: 'Thêm phòng',
    search: 'Tìm theo mã, tên hoặc vị trí phòng',
    icon: DoorOpen,
  },
  staff: {
    title: 'Tài khoản nhân viên',
    subtitle: 'Quản lý tài khoản trưởng khoa, bác sĩ, dược sĩ và lễ tân của cơ sở.',
    addLabel: 'Thêm nhân viên',
    search: 'Tìm mã, họ tên, email hoặc số điện thoại',
    icon: UsersRound,
  },
  service: {
    title: 'Dịch vụ khám & Bảng giá',
    subtitle: 'Quản lý danh mục dịch vụ, thời lượng, phạm vi BHYT và giá niêm yết.',
    addLabel: 'Thêm dịch vụ',
    search: 'Tìm theo mã hoặc tên dịch vụ',
    icon: BadgeDollarSign,
  },
} satisfies Record<EntityKind, { title: string; subtitle: string; addLabel: string; search: string; icon: typeof Building2 }>;

const statusOptions = [
  { value: 'ALL', label: 'Tất cả trạng thái' },
  { value: 'ACTIVE', label: 'Đang hoạt động' },
  { value: 'INACTIVE', label: 'Tạm ngừng' },
] as const;

function StatusBadge({ active }: { active: boolean }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-emerald-500' : 'bg-slate-400'}`} />
      {active ? 'Đang hoạt động' : 'Tạm ngừng'}
    </span>
  );
}

function StaffStatusBadge({ status }: { status: StaffAccount['status'] }) {
  const meta = {
    ACTIVE: { label: 'Đang hoạt động', className: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
    LOCKED: { label: 'Đã khóa', className: 'bg-amber-50 text-amber-700', dot: 'bg-amber-500' },
    DEACTIVATED: { label: 'Đã nghỉ việc', className: 'bg-slate-100 text-slate-500', dot: 'bg-slate-400' },
  }[status];
  return <span className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${meta.className}`}><span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />{meta.label}</span>;
}

function Toggle({ active, disabled = false, onClick }: { active: boolean; disabled?: boolean; onClick: () => void }) {
  return <AdminTableAction disabled={disabled} label={active ? 'Tạm ngừng' : 'Kích hoạt'} icon={active ? <PauseCircle /> : <PlayCircle />} onClick={onClick} />;
}



export function ResourceListView({ kind, items, specialties, staff, defaultSlotMinutes, onAdd, onEdit, onToggle }: ResourceListViewProps) {
  const [query, setQuery] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('ALL');
  const [roleFilter, setRoleFilter] = useState<StaffRole | 'ALL'>('ALL');
  const [status, setStatus] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [attempt, setAttempt] = useState(0);
  const [remote, setRemote] = useState<PageResponse<AdminEntity> | null>(null);
  const [error, setError] = useState('');
  const [searchInput, setSearchInput] = useState('');
  // The staff API does not accept a role filter; filter the full loaded catalog
  // before slicing so matching staff on other pages are not lost.
  const local = kind === 'department' || (kind === 'staff' && roleFilter !== 'ALL');
  useEffect(() => {
    if (local) return;
    const controller = new AbortController();
    searchResourcePage(kind, query, status === 'ALL' ? null : status === 'ACTIVE', page, controller.signal, specialtyFilter, pageSize)
      .then(data => {
        if (controller.signal.aborted) return;
        if (page > 0 && page >= data.totalPages) {
          setPage(Math.max(0, data.totalPages - 1)); setRemote(null); setError(''); return;
        }
        setRemote(data); setError('');
      })
      .catch(e => { if (!controller.signal.aborted) setError(e instanceof Error ? e.message : 'Không tải được danh sách.'); });
    return () => controller.abort();
  }, [kind, query, status, page, pageSize, items, local, specialtyFilter, attempt]);
  const meta = SECTION_META[kind];
  const SectionIcon = meta.icon;
  const specialtyOptions = [
    { value: 'ALL', label: 'Tất cả chuyên khoa' },
    { value: 'NONE', label: 'Chưa gán chuyên khoa' },
    ...specialties.map(item => ({ value: String(item.specialtyId), label: item.active ? item.name : `${item.name} (tạm ngừng)` })),
  ];
  const applySearch = useCallback((keyword: string) => {
    setQuery(keyword);
    setPage(0);
    setRemote(null);
  }, []);

  const localItems = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('vi');
    return items.filter((item) => {
      if (kind === 'staff' && roleFilter !== 'ALL' && !(item as StaffAccount).roles.includes(roleFilter)) return false;
      if (kind === 'room' && specialtyFilter !== 'ALL') {
        const room = item as Room;
        if (specialtyFilter === 'NONE' ? room.specialtyId != null : room.specialtyId !== Number(specialtyFilter)) return false;
      }
      if (status === 'ACTIVE' && !item.active) return false;
      if (status === 'INACTIVE' && item.active) return false;
      if (!normalizedQuery) return true;

      const searchable = 'staffCode' in item
        ? `${item.staffCode} ${item.fullName} ${item.email} ${item.rankName ?? ''} ${item.roles.join(' ')}`
        : 'location' in item
          ? `${item.code} ${item.name} ${item.location}`
          : `${item.code} ${item.name}`;
      return searchable.toLocaleLowerCase('vi').includes(normalizedQuery);
    });
  }, [items, query, status, kind, specialtyFilter, roleFilter]);

  const total = local ? localItems.length : remote?.totalElements ?? 0;
  const localPagination = paginationModel(total, page, pageSize);
  const filteredItems = local ? localItems.slice(localPagination.pageIndex * pageSize, (localPagination.pageIndex + 1) * pageSize) : remote?.content ?? [];
  function changePage(nextPage: number) {
    setPage(nextPage); setRemote(null); setError('');
  }
  function changePageSize(size: number) {
    setPageSize(size); changePage(0);
  }
  const departmentHeadNames = (departmentId: number) => staff
    .filter((item) => item.active && item.departmentId === departmentId && item.roles.includes('DEPARTMENT_HEAD'))
    .map((item) => item.fullName);

  return (
    <AdminListPanel appointmentListLayout title={meta.title} description={meta.subtitle} icon={<SectionIcon className="size-5" />}
      actions={<AddButton disabled={!local && !remote && !error} onClick={() => onAdd(kind)}>{meta.addLabel}</AddButton>} aria-busy={!local && !remote && !error}
      headerContent={<AdminListToolbar className="min-w-0 basis-full border-0 bg-transparent p-0 sm:px-0" disabled={!local && !remote && !error} compact>
        <AutoSearchBar className="min-w-0 flex-1 basis-48 sm:min-w-48" aria-label={meta.search} placeholder={meta.search}
          value={searchInput} appliedValue={query} onValueChange={setSearchInput} onSearch={applySearch} />
        <AdminAdvancedFilters activeCount={Number(status !== 'ALL') + Number(kind === 'room' && specialtyFilter !== 'ALL') + Number(kind === 'staff' && roleFilter !== 'ALL')}
          onReset={() => { if (status === 'ALL' && specialtyFilter === 'ALL' && roleFilter === 'ALL') return; setStatus('ALL'); setSpecialtyFilter('ALL'); setRoleFilter('ALL'); changePage(0); }}>
        {kind === 'room' && <AdminListFilter stackedLabel floatingResults allValue="ALL" label="Chuyên khoa" value={specialtyFilter} options={specialtyOptions}
          onChange={value => { setSpecialtyFilter(value); changePage(0); }} />}
        {kind === 'staff' && <AdminListFilter stackedLabel floatingResults allValue="ALL" label="Vai trò" value={roleFilter}
          options={[{ value: 'ALL', label: 'Tất cả vai trò' }, ...Object.entries(STAFF_ROLE_LABELS).map(([value, label]) => ({ value: value as StaffRole, label }))]}
          onChange={value => { setRoleFilter(value); changePage(0); }} />}
        <AdminListFilter stackedLabel floatingResults allValue="ALL" label="Trạng thái" value={status} options={statusOptions}
          onChange={value => { setStatus(value); changePage(0); }} />
        </AdminAdvancedFilters>
      </AdminListToolbar>}>

      <ScrollableTable stickyActions compactActions label={`Danh sách ${meta.title.toLocaleLowerCase('vi')}`} maxHeight="none" key={`${page}:${pageSize}:${query}:${status}:${specialtyFilter}:${roleFilter}`}>
        {kind === 'department' && (
          <table className="w-full text-left text-sm" style={{ minWidth: 1246 }}><AdminTableColumns fixedLastColumn widths={[280, 160, 220, 280, 170, 120]} />
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500"><tr><th scope="col" className="px-5 py-3">Khoa</th><th scope="col" className="px-4 py-3">Loại khoa</th><th scope="col" className="px-4 py-3">Trưởng khoa</th><th scope="col" className="px-4 py-3">Mô tả</th><th scope="col" className="px-4 py-3">Trạng thái</th><th scope="col" className="px-5 py-3 text-right">Thao tác</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {(filteredItems as Department[]).map((item) => (
                <AdminDetailRow title={`Chi tiết ${"fullName" in item ? item.fullName : item.name}`} fields={resourceDetailFields(item, specialties, staff, defaultSlotMinutes)} className={!item.active ? 'bg-slate-50/70' : 'hover:bg-blue-50/20'} key={item.id}>
                  <td className="px-5 py-4"><p className="font-bold text-slate-900"><AdminTableText plain text={item.name} /></p><p className="mt-1 font-mono text-xs text-slate-400"><AdminTableText plain text={item.code} lines={1} /></p></td>
                  <td className="px-4 py-4"><span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">{DEPARTMENT_TYPE_LABELS[item.type]}</span></td>
                  <td className="px-4 py-4"><AdminTableText plain text={departmentHeadNames(item.id).join(', ')} /></td>
                  <td className="max-w-sm px-4 py-4 text-slate-600"><AdminTableText plain text={item.description} /></td>
                  <td className="px-4 py-4"><StatusBadge active={item.active} /></td>
                  <td className="px-5 py-4"><div className="flex items-center justify-center gap-2"><AdminTableAction label="Chỉnh sửa" icon={<Pencil />} onClick={() => onEdit('department', item.id)} /><Toggle active={item.active} onClick={() => void onToggle('department', item.id)} /></div></td>
                </AdminDetailRow>
              ))}
            </tbody>
          </table>
        )}

        {kind === 'specialty' && (
          <table className="w-full text-left text-sm" style={{ minWidth: 794 }}><AdminTableColumns fixedLastColumn widths={[220, 330, 140, 80]} />
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500"><tr><th scope="col" className="px-5 py-3">Chuyên khoa</th><th scope="col" className="px-4 py-3">Mô tả</th><th scope="col" className="px-4 py-3">Trạng thái</th><th scope="col" className="px-5 py-3 text-right">Thao tác</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {(filteredItems as Specialty[]).map((item) => (
                <AdminDetailRow title={`Chi tiết ${"fullName" in item ? item.fullName : item.name}`} fields={resourceDetailFields(item, specialties, staff, defaultSlotMinutes)} className={!item.active ? 'bg-slate-50/70' : 'hover:bg-blue-50/20'} key={item.id}>
                  <td className="px-5 py-4 font-bold text-slate-900"><AdminTableText plain text={item.name} /></td>
                  <td className="max-w-md px-4 py-4 text-slate-600"><AdminTableText plain text={item.description} /></td>
                  <td className="px-4 py-4"><StatusBadge active={item.active} /></td>
                  <td className="px-5 py-4"><div className="flex items-center justify-center gap-2"><Toggle active={item.active} onClick={() => void onToggle('specialty', item.id)} /></div></td>
                </AdminDetailRow>
              ))}
            </tbody>
          </table>
        )}

        {kind === 'room' && (
          <table className="w-full text-left text-sm" style={{ minWidth: 1150 }}><AdminTableColumns fixedLastColumn widths={[280, 230, 160, 230, 170, 80]} />
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th scope="col" className="px-5 py-3">Phòng</th>
                <th scope="col" className="px-4 py-3">Loại & vị trí</th>
                <th scope="col" className="px-4 py-3">Loại dịch vụ</th>
                <th scope="col" className="px-4 py-3">Năng lực tiếp nhận</th>
                <th scope="col" className="px-4 py-3">Trạng thái</th>
                <th scope="col" className="px-3 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(filteredItems as Room[]).map((item) => (
                <AdminDetailRow title={`Chi tiết ${"fullName" in item ? item.fullName : item.name}`} fields={resourceDetailFields(item, specialties, staff, defaultSlotMinutes)} className={!item.active ? 'bg-slate-50/70' : 'hover:bg-blue-50/20'} key={item.id}>
                  <td className="px-5 py-4"><p className="font-bold text-slate-900"><AdminTableText plain text={item.name} /></p><p className="mt-1 font-mono text-xs text-slate-400"><AdminTableText plain text={item.code} lines={1} /></p></td>
                  <td className="px-4 py-4"><p className="font-semibold text-slate-700">{ROOM_TYPE_LABELS[item.type]}</p><p className="mt-1 text-xs text-slate-500"><AdminTableText plain text={item.location} /></p></td>
                  <td className="px-4 py-4 text-slate-700">{item.serviceType === 'SERVICE' ? 'Dịch vụ' : item.serviceType ?? '-'}</td>
                  <td className="px-4 py-4">
                    <p className="font-semibold text-slate-700">{(item.slotMinutes ?? defaultSlotMinutes) != null ? `${item.slotMinutes ?? defaultSlotMinutes} phút` : '-'}</p>
                    {item.maxPatients != null && <p className="mt-1 text-xs text-slate-500">{item.maxPatients} bệnh nhân / khung</p>}
                    {(item.slotMinutes == null || item.maxPatients == null) && <p className="mt-1 text-xs text-slate-500">Theo cấu hình bệnh viện</p>}
                  </td>
                  <td className="px-4 py-4"><StatusBadge active={item.active} /></td>
                  <td className="px-3 py-4 text-right"><AdminTableAction label="Chỉnh sửa" icon={<Pencil />} onClick={() => onEdit('room', item.id)} /></td>
                </AdminDetailRow>
              ))}
            </tbody>
          </table>
        )}

        {kind === 'staff' && (
          <table className="w-full text-left text-sm" style={{ minWidth: 1316 }}>
            <AdminTableColumns fixedLastColumn widths={[245, 190, 145, 170, 260, 170, 120]} />
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th scope="col" className="px-5 py-3">Nhân viên</th>
                <th scope="col" className="px-4 py-3">Vai trò</th>
                <th scope="col" className="px-4 py-3">Chuyên khoa</th>
                <th scope="col" className="px-4 py-3">Chức danh</th>
                <th scope="col" className="px-4 py-3">Email</th>
                <th scope="col" className="px-4 py-3">Trạng thái</th>
                <th scope="col" className="px-5 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(filteredItems as StaffAccount[]).map((item) => {
                const specialtyName = specialties.find(specialty => specialty.specialtyId === item.specialtyId)?.name;
                return (
                  <AdminDetailRow title={`Chi tiết ${item.fullName}`} fields={resourceDetailFields(item, specialties, staff, defaultSlotMinutes)} className={!item.active ? 'bg-slate-50/70' : 'hover:bg-blue-50/20'} key={item.id}>
                    <td className="px-5 py-4">
                      <p className="font-bold text-slate-900"><AdminTableText plain text={item.fullName} /></p>
                      <p className="mt-1 font-mono text-xs text-slate-400"><AdminTableText plain text={item.staffCode} lines={1} /></p>
                    </td>
                    <td className="px-4 py-4"><div className="flex max-w-xs flex-wrap gap-1.5">{!item.roles.length && <AdminTableText plain />}{item.roles.map((role) => <span className="rounded-md bg-violet-50 px-2 py-1 text-xs font-bold text-violet-700" key={role}>{STAFF_ROLE_LABELS[role]}</span>)}</div></td>
                    <td className="px-4 py-4 text-slate-700"><AdminTableText plain text={specialtyName} /></td>
                    <td className="px-4 py-4 text-slate-700"><AdminTableText plain text={item.rankName} /></td>
                    <td className="px-4 py-4 font-medium text-slate-700"><AdminTableText plain text={item.email} lines={1} /></td>
                    <td className="px-4 py-4"><StaffStatusBadge status={item.status} /></td>
                    <td className="px-5 py-4"><div className="flex items-center justify-center gap-2"><AdminTableAction label="Chỉnh sửa" icon={<Pencil />} onClick={() => onEdit('staff', item.id)} /><span className="inline-flex flex-col items-end gap-1"><Toggle active={item.active} disabled={item.status === 'DEACTIVATED' || item.roles.includes('HOSPITAL_ADMIN')} onClick={() => void onToggle('staff', item.id)} /></span></div></td>
                  </AdminDetailRow>
                );
              })}
            </tbody>
          </table>
        )}

        {kind === 'service' && (
          <table className="w-full text-left text-sm" style={{ minWidth: 1446 }}><AdminTableColumns fixedLastColumn widths={[300, 200, 190, 280, 170, 170, 120]} />
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500"><tr><th scope="col" className="px-5 py-3">Dịch vụ</th><th scope="col" className="px-4 py-3">Nhóm dịch vụ</th><th scope="col" className="px-4 py-3">Loại phòng thực hiện</th><th scope="col" className="px-4 py-3">Mô tả</th><th scope="col" className="px-4 py-3 text-right">Giá niêm yết</th><th scope="col" className="px-4 py-3">Trạng thái</th><th scope="col" className="px-5 py-3 text-right">Thao tác</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {(filteredItems as MedicalService[]).map((item) => (
                <AdminDetailRow title={`Chi tiết ${"fullName" in item ? item.fullName : item.name}`} fields={resourceDetailFields(item, specialties, staff, defaultSlotMinutes)} className={!item.active ? 'bg-slate-50/70' : 'hover:bg-blue-50/20'} key={item.id}>
                  <td className="px-5 py-4"><p className="font-bold text-slate-900"><AdminTableText plain text={item.name} /></p><p className="mt-1 font-mono text-xs text-slate-400"><AdminTableText plain text={item.code} lines={1} /></p></td>
                  <td className="px-4 py-4"><span className="block max-w-full rounded-md bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700"><AdminTableText plain text={item.serviceCategoryName} lines={1} /></span></td>
                  <td className="whitespace-nowrap px-4 py-4 text-slate-700">{item.roomType ? <AdminTableText plain text={SERVICE_ROOM_TYPE_LABELS[item.roomType] ?? item.roomType} lines={1} /> : <AdminTableText plain />}</td>
                  <td className="max-w-sm px-4 py-4 text-slate-600"><AdminTableText plain text={item.description} /></td>
                  <td className="px-4 py-4 whitespace-nowrap text-right text-sm font-semibold text-slate-900">{new Intl.NumberFormat('vi-VN').format(item.price)} ₫</td>
                  <td className="px-4 py-4"><StatusBadge active={item.active} /></td>
                  <td className="px-5 py-4"><div className="flex items-center justify-center gap-2"><AdminTableAction label="Chỉnh sửa" icon={<Pencil />} onClick={() => onEdit('service', item.id)} /><Toggle active={item.active} onClick={() => void onToggle('service', item.id)} /></div></td>
                </AdminDetailRow>
              ))}
            </tbody>
          </table>
        )}

        {filteredItems.length === 0 && (local || remote) && (
          <div className="flex min-h-56 flex-col items-center justify-center px-6 text-center">
            <Search className="h-9 w-9 text-slate-300" />
            <p className="mt-3 font-bold text-slate-700">Không tìm thấy dữ liệu phù hợp</p>
            <p className="mt-1 text-sm text-slate-500">Thử thay đổi từ khóa hoặc bộ lọc.</p>
          </div>
        )}
        {!local && !remote && !error && <p role="status" className="p-4 text-sm text-slate-500">Đang tải dữ liệu…</p>}
        {error && <AdminListLoadError message={error} onRetry={() => { setError(''); setRemote(null); setAttempt(value => value + 1); }} />}
      </ScrollableTable>
      <DataTablePagination
        pageIndex={local ? localPagination.pageIndex : page}
        pageSize={pageSize}
        totalRecords={total}
        disabled={!local && (!remote || Boolean(error))}
        ariaLabel={`Phân trang ${meta.title.toLocaleLowerCase('vi')}`}
        onPageChange={changePage}
        onPageSizeChange={changePageSize}
      />
    </AdminListPanel>
  );
}
