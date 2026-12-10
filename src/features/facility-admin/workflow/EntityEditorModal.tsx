'use client';

import { FormSelect } from '@/src/shared/components/FormSelect';

import { useState, type FormEvent } from 'react';
import { BadgeDollarSign, Building2, DoorOpen, Save, Stethoscope, UserPlus, X } from 'lucide-react';
import { Modal } from '@/src/shared/components/Modal';
import { SearchableDropdown } from '@/src/shared/components/SearchableDropdown';
import { ToggleSwitch } from '@/src/shared/components/ToggleSwitch';
import { ROOM_TYPE_LABELS, SERVICE_ROOM_TYPE_LABELS, STAFF_ROLE_LABELS } from '../data/facility-admin-data';
import type {
  AdminEntity,
  Department,
  EntityKind,
  MedicalService,
  RankCatalogItem,
  Room,
  ServiceCategory,
  Specialty,
  SpecialtyCatalogItem,
  StaffAccount,
  StaffRole,
} from '../types';

interface EntityEditorModalProps {
  kind: EntityKind;
  entity?: AdminEntity;
  departments: Department[];
  specialtyCatalog: SpecialtyCatalogItem[];
  specialties: Specialty[];
  rankCatalog: RankCatalogItem[];
  serviceCategories: ServiceCategory[];
  onClose: () => void;
  onRoomStatusChange: (id: number, active: boolean) => Promise<void>;
  onSave: (entity: AdminEntity) => Promise<void>;
}

type FormState = Record<string, string | boolean | string[]>;

const META = {
  department: { singular: 'Khoa', icon: Building2 },
  specialty: { singular: 'Chuyên khoa', icon: Stethoscope },
  room: { singular: 'Phòng', icon: DoorOpen },
  staff: { singular: 'Nhân viên', icon: UserPlus },
  service: { singular: 'Dịch vụ', icon: BadgeDollarSign },
};

const STAFF_ROLES: StaffRole[] = [
  'DOCTOR',
  'DEPARTMENT_HEAD',
  'RECEPTIONIST',
  'PHARMACIST',
  'PARACLINICAL_TECHNICIAN',
  'HOSPITAL_LEADER',
  'HOSPITAL_ADMIN',
];

const inputClass = 'h-11 w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 mc-control-text hover:enabled:border-slate-400 text-slate-900 outline-none focus:border-primary-pressed focus:bg-white focus:ring-4 focus:ring-tint-border';

const labelClass = 'mb-1.5 block mc-form-label font-semibold text-slate-700';

function initialForm(kind: EntityKind, entity?: AdminEntity): FormState {
  if (kind === 'department') {
    const item = entity as Department | undefined;
    return { code: item?.code ?? '', name: item?.name ?? '', type: item?.type ?? 'CLINICAL', description: item?.description ?? '' };
  }
  if (kind === 'specialty') {
    const item = entity as Specialty | undefined;
    return { specialtyId: String(item?.specialtyId ?? '') };
  }
  if (kind === 'room') {
    const item = entity as Room | undefined;
    return {
      code: item?.code ?? '', name: item?.name ?? '', type: item?.type ?? 'EXAM', location: item?.location ?? '',
      slotMinutes: String(item?.slotMinutes ?? ''),
      specialtyId: String(item?.specialtyId ?? ''), serviceType: item?.serviceType ?? 'BHYT',
    };
  }
  if (kind === 'staff') {
    const item = entity as StaffAccount | undefined;
    return {
      staffCode: item?.staffCode ?? '', fullName: item?.fullName ?? '', email: item?.email ?? '',
      gender: item?.gender ?? 'MALE', roles: item?.roles ?? ['DOCTOR'],
      specialtyId: String(item?.specialtyId ?? ''), rankId: String(item?.rankId ?? ''), initialPassword: '',
    };
  }
  const item = entity as MedicalService | undefined;
  return {
    code: item?.code ?? '', name: item?.name ?? '',
    serviceCategoryId: String(item?.serviceCategoryId ?? ''),
    roomType: item?.roomType ?? '',
    price: String(item?.price ?? 0), description: item?.description ?? '',
  };
}

export function EntityEditorModal({
  kind,
  entity,
  specialtyCatalog,
  specialties,
  rankCatalog,
  serviceCategories,
  onClose,
  onRoomStatusChange,
  onSave,
}: EntityEditorModalProps) {
  const [form, setForm] = useState<FormState>(() => initialForm(kind, entity));
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [changingRoomStatus, setChangingRoomStatus] = useState(false);
  const isRoom = kind === 'room';
  const busy = submitting || changingRoomStatus;
  const meta = META[kind];
  const ModalIcon = meta.icon;
  const isEditing = Boolean(entity);
  const selectedSpecialty = specialtyCatalog.find((item) => String(item.id) === form.specialtyId);

  const update = (key: string, value: string | boolean | string[]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setError('');
  };

  const toggleRole = (role: StaffRole) => {
    const roles = form.roles as string[];
    update('roles', roles.includes(role) ? roles.filter((item) => item !== role) : [...roles, role]);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const id = entity?.id ?? -1;
    const active = entity?.active ?? true;

    setError('');
    setSubmitting(true);
    try {
      if (kind === 'department') {
        await onSave({ id, active, code: String(form.code).trim().toUpperCase(), name: String(form.name).trim(), type: form.type as Department['type'], description: String(form.description).trim() });
        return;
      }
      if (kind === 'specialty') {
        if (!selectedSpecialty) throw new Error('Vui lòng chọn chuyên khoa trong danh mục chung.');
        await onSave({ id, active, specialtyId: selectedSpecialty.id, code: selectedSpecialty.code, name: selectedSpecialty.name, description: selectedSpecialty.description });
        return;
      }
      if (kind === 'room') {
        await onSave({
          id, active, code: String(form.code).trim().toUpperCase(), name: String(form.name).trim(),
          type: form.type as Room['type'], location: String(form.location).trim(),
          slotMinutes: form.slotMinutes ? Number(form.slotMinutes) : null, maxPatients: (entity as Room | undefined)?.maxPatients ?? null,
          specialtyId: form.specialtyId ? Number(form.specialtyId) : undefined,
          serviceType: form.type === 'EXAM' ? form.serviceType as Room['serviceType'] : undefined,
        });
        return;
      }
      if (kind === 'staff') {
        const roles = form.roles as StaffRole[];
        if (roles.length === 0) throw new Error('Vui lòng chọn ít nhất một vai trò.');
        if (roles.includes('DOCTOR') && !form.specialtyId) throw new Error('Vui lòng chọn chuyên khoa cho bác sĩ.');
        if (roles.includes('DOCTOR') && !form.rankId) throw new Error('Bác sĩ phải được gắn chức danh chuyên môn.');
        if (!roles.includes('DOCTOR') && form.rankId) throw new Error('Chỉ tài khoản bác sĩ mới được gắn chức danh chuyên môn.');
        await onSave({
          id,
          active,
          staffCode: String(form.staffCode).trim().toUpperCase(),
          fullName: String(form.fullName).trim(),
          email: String(form.email).trim(),
          gender: form.gender as StaffAccount['gender'],
          roles,
          specialtyId: form.specialtyId ? Number(form.specialtyId) : undefined,
          rankId: form.rankId ? Number(form.rankId) : undefined,
          status: (entity as StaffAccount | undefined)?.status ?? 'ACTIVE',
          initialPassword: isEditing ? undefined : String(form.initialPassword),
        });
        return;
      }

      const category = serviceCategories.find((item) => item.id === Number(form.serviceCategoryId));
      if (!category) throw new Error('Vui lòng chọn nhóm dịch vụ.');
      const roomType = form.roomType as MedicalService['roomType'];
      if (!roomType || !Object.hasOwn(SERVICE_ROOM_TYPE_LABELS, roomType)) {
        throw new Error('Vui lòng chọn loại phòng thực hiện dịch vụ.');
      }
      await onSave({
        id,
        active,
        code: String(form.code).trim().toUpperCase(),
        name: String(form.name).trim(),
        serviceCategoryId: category.id,
        serviceCategoryCode: category.code,
        serviceCategoryName: category.name,
        roomType,
        price: Number(form.price),
        description: String(form.description).trim(),
      });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Không thể lưu dữ liệu.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRoomStatusChange = async (active: boolean) => {
    if (!entity || busy) return;
    setError('');
    setChangingRoomStatus(true);
    try {
      await onRoomStatusChange(entity.id, active);
    } catch (statusError) {
      setError(statusError instanceof Error ? statusError.message : 'Không thể cập nhật trạng thái phòng.');
    } finally {
      setChangingRoomStatus(false);
    }
  };

  const content = (
    <>
        <div className={`sticky top-0 z-10 flex shrink-0 items-center gap-3 border-b border-slate-100 bg-white px-5 py-4 sm:px-6 ${kind === 'specialty' && !isEditing ? 'rounded-t-2xl' : ''}`}>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-tint text-primary ring-1 ring-tint-border"><ModalIcon className="h-5 w-5" /></div>
          <div className="flex-1"><h2 className="mc-dialog-title font-extrabold text-slate-950">{isEditing ? 'Cập nhật' : 'Thêm'} {meta.singular}</h2>{(kind !== 'specialty' || isEditing) && <p className="mt-0.5 mc-caption text-slate-600">Các trường có dấu * là bắt buộc.</p>}</div>
          <button aria-label="Đóng" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700" disabled={isRoom && busy} onClick={onClose} type="button"><X className="h-5 w-5" /></button>
        </div>

        <form className={isRoom ? 'flex min-h-0 flex-col' : undefined} onSubmit={handleSubmit}>
          <div className={`grid gap-4 p-5 sm:grid-cols-2 sm:p-6 ${isRoom ? 'min-h-0 overflow-y-auto' : ''}`}>
            {(kind === 'department' || kind === 'room' || kind === 'service') && (
              <label><span className={labelClass}>Mã {meta.singular} <span className="text-rose-600">*</span></span><input className={`${inputClass} font-mono uppercase`} maxLength={20} onChange={(event) => update('code', event.target.value)} required value={String(form.code)} /></label>
            )}
            {kind === 'staff' && (
              <label><span className={labelClass}>Mã nhân viên <span className="text-rose-600">*</span></span><input className={`${inputClass} font-mono uppercase`} maxLength={20} onChange={(event) => update('staffCode', event.target.value)} required value={String(form.staffCode)} /></label>
            )}
            {kind !== 'specialty' && <label><span className={labelClass}>{kind === 'staff' ? 'Họ và tên' : `Tên ${meta.singular}`} <span className="text-rose-600">*</span></span><input className={inputClass} maxLength={255} onChange={(event) => update(kind === 'staff' ? 'fullName' : 'name', event.target.value)} required value={String(form[kind === 'staff' ? 'fullName' : 'name'])} /></label>}

            {kind === 'department' && (
              <><label><span className={labelClass}>Loại khoa <span className="text-rose-600">*</span></span><FormSelect label="Loại khoa" className={inputClass} onChange={(event) => update('type', event.target.value)} value={String(form.type)}><option value="CLINICAL">Lâm sàng</option><option value="PARACLINICAL">Cận lâm sàng</option><option value="EMERGENCY">Cấp cứu</option><option value="ADMINISTRATIVE">Hành chính</option></FormSelect></label><label className="sm:col-span-2"><span className={labelClass}>Mô tả</span><textarea className={`${inputClass} min-h-24 py-3`} onChange={(event) => update('description', event.target.value)} value={String(form.description)} /></label></>
            )}

            {kind === 'specialty' && (
              <>
                {isEditing ? <label className="sm:col-span-2">
                  <span className={labelClass}>Danh mục chuyên khoa chung <span className="text-rose-600">*</span></span>
                  <FormSelect label="Danh mục chuyên khoa chung" className={inputClass} onChange={(event) => update('specialtyId', event.target.value)} required value={String(form.specialtyId)}>
                    <option value="">Chọn chuyên khoa</option>
                    {specialtyCatalog.map((item) => <option key={item.id} value={item.id}>{item.code} · {item.name}</option>)}
                  </FormSelect>
                </label> : (
                  <SearchableDropdown
                    className="sm:col-span-2"
                    emptyMessage="Không tìm thấy chuyên khoa"
                    label={<>Danh mục chuyên khoa chung <span className="text-rose-600">*</span></>}
                    onChange={(value) => update('specialtyId', value)}
                    options={specialtyCatalog.map((item) => ({
                      value: String(item.id),
                      label: item.name,
                      searchText: item.name,
                    }))}
                    placeholder="Chọn chuyên khoa"
                    placement="overlay"
                    searchPlaceholder="Nhập tên chuyên khoa"
                    value={String(form.specialtyId)}
                  />
                )}
                {isEditing && <p className="-mt-2 text-xs text-slate-500 sm:col-span-2">Tên, mã và mô tả do Super Admin quản lý trong danh mục chung.</p>}
              </>
            )}

            {kind === 'room' && (
              <>
                <label><span className={labelClass}>Loại phòng <span className="text-rose-600">*</span></span><FormSelect label="Loại phòng" className={inputClass} onChange={(event) => update('type', event.target.value)} value={String(form.type)}>{Object.entries(ROOM_TYPE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</FormSelect></label>
                <label><span className={labelClass}>Vị trí</span><input className={inputClass} maxLength={255} onChange={(event) => update('location', event.target.value)} placeholder="VD: Tầng 2 · Khu A" value={String(form.location)} /></label>
                <label><span className={labelClass}>Thời lượng mỗi khung (phút)</span><input className={inputClass} max={120} min={5} onChange={(event) => update('slotMinutes', event.target.value)} type="number" value={String(form.slotMinutes)} /></label>
                <label><span className={labelClass}>Chuyên khoa{form.type === 'EXAM' && ' *'}</span><FormSelect label="Chuyên khoa" name="specialtyId" className={inputClass} onChange={(event) => update('specialtyId', event.target.value)} required={form.type === 'EXAM'} value={String(form.specialtyId)}><option value="">Chọn chuyên khoa</option>{specialties.filter((item) => item.active || item.specialtyId === Number(form.specialtyId)).map((item) => <option disabled={!item.active} key={item.specialtyId} value={item.specialtyId}>{item.name}{!item.active && ' (tạm ngừng)'}</option>)}</FormSelect></label>
                {form.type === 'EXAM' && <label><span className={labelClass}>Loại khám *</span><FormSelect label="Loại khám" name="serviceType" className={inputClass} onChange={(event) => update('serviceType', event.target.value)} required value={String(form.serviceType)}><option value="BHYT">Bảo hiểm y tế</option><option value="SERVICE">Dịch vụ</option></FormSelect></label>}
                <p className="sm:col-span-2 text-xs leading-5 text-slate-500">Sức chứa mỗi khung dùng cấu hình chung của bệnh viện. Để trống thời lượng để dùng khung giờ mặc định của bệnh viện.</p>
                {entity && (
                  <div className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 sm:col-span-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">Trạng thái hoạt động</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {entity.active ? 'Đang hoạt động' : 'Tạm ngừng'}. Thay đổi áp dụng ngay.
                      </p>
                    </div>
                    <ToggleSwitch checked={entity.active} disabled={busy} label="Bật hoặc tắt hoạt động của phòng" onChange={handleRoomStatusChange} />
                  </div>
                )}
              </>
            )}

            {kind === 'staff' && (
              <>
                <label><span className={labelClass}>Email cơ quan <span className="text-rose-600">*</span></span><input className={inputClass} maxLength={255} onChange={(event) => update('email', event.target.value)} required type="email" value={String(form.email)} /><span className="mt-1 block mc-caption text-slate-600">Backend không chấp nhận địa chỉ @gmail.com.</span></label>
                <label><span className={labelClass}>Giới tính <span className="text-rose-600">*</span></span><FormSelect label="Giới tính" className={inputClass} onChange={(event) => update('gender', event.target.value)} value={String(form.gender)}><option value="MALE">Nam</option><option value="FEMALE">Nữ</option><option value="OTHER">Khác</option></FormSelect></label>
                <label><span className={labelClass}>Chức danh bác sĩ</span><FormSelect label="Chức danh bác sĩ" className={inputClass} onChange={(event) => update('rankId', event.target.value)} value={String(form.rankId)}><option value="">Không áp dụng</option>{rankCatalog.map((item) => <option key={item.id} value={item.id}>{item.code} · {item.name}</option>)}</FormSelect></label>
                <label><span className={labelClass}>Chuyên khoa bác sĩ{(form.roles as string[]).includes('DOCTOR') && ' *'}</span><FormSelect label="Chuyên khoa bác sĩ" name="specialtyId" className={inputClass} onChange={(event) => update('specialtyId', event.target.value)} required={(form.roles as string[]).includes('DOCTOR')} value={String(form.specialtyId)}><option value="">Chọn chuyên khoa</option>{specialties.filter((item) => item.active || item.specialtyId === Number(form.specialtyId)).map((item) => <option disabled={!item.active} key={item.specialtyId} value={item.specialtyId}>{item.name}{!item.active && ' (tạm ngừng)'}</option>)}</FormSelect></label>
                <fieldset className="sm:col-span-2"><legend className={labelClass}>Vai trò <span className="text-rose-600">*</span></legend><div className="grid gap-2 sm:grid-cols-2">{STAFF_ROLES.map((role) => <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700" key={role}><input checked={(form.roles as string[]).includes(role)} className="h-4 w-4 accent-primary" onChange={() => toggleRole(role)} type="checkbox" />{STAFF_ROLE_LABELS[role]}</label>)}</div></fieldset>
                {!isEditing && <label className="sm:col-span-2"><span className={labelClass}>Mật khẩu ban đầu <span className="text-rose-600">*</span></span><input autoComplete="new-password" className={inputClass} minLength={8} onChange={(event) => update('initialPassword', event.target.value)} pattern="(?=.*[A-Za-z])(?=.*\d).{8,}" required type="password" value={String(form.initialPassword)} /><span className="mt-1 block mc-caption text-slate-600">Tối thiểu 8 ký tự, có ít nhất một chữ cái và một chữ số.</span></label>}
              </>
            )}

            {kind === 'service' && (
              <>
                <label className="sm:col-span-2">
                  <span className={labelClass}>Loại phòng thực hiện <span className="text-rose-600">*</span></span>
                  <FormSelect label="Loại phòng thực hiện" className={inputClass} onChange={(event) => update('roomType', event.target.value)} required value={String(form.roomType)}>
                    <option value="">Chọn loại phòng</option>
                    {Object.entries(SERVICE_ROOM_TYPE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </FormSelect>
                  <span className="mt-1 block text-xs text-slate-500">Chọn loại phòng thực hiện dịch vụ. Dịch vụ chưa cấu hình cần được chọn loại phòng trước khi lưu.</span>
                </label>
                <label className="sm:col-span-2"><span className={labelClass}>Nhóm dịch vụ <span className="text-rose-600">*</span></span><FormSelect label="Nhóm dịch vụ" className={inputClass} onChange={(event) => update('serviceCategoryId', event.target.value)} required value={String(form.serviceCategoryId)}><option value="">Chọn nhóm dịch vụ</option>{serviceCategories.map((item) => <option key={item.id} value={item.id}>{item.code} · {item.name}</option>)}</FormSelect></label>
                <label><span className={labelClass}>Giá niêm yết (VNĐ) <span className="text-rose-600">*</span></span><input className={inputClass} max={999999999999} min={0} onChange={(event) => update('price', event.target.value)} required step={1} type="number" value={String(form.price)} /></label>
                <label className="sm:col-span-2"><span className={labelClass}>Mô tả</span><textarea className={`${inputClass} min-h-24 py-3`} onChange={(event) => update('description', event.target.value)} value={String(form.description)} /></label>
              </>
            )}

            {error && <p className="sm:col-span-2 rounded-lg bg-rose-50 px-3 py-2 mc-body font-semibold text-rose-700" role="alert">{error}</p>}
          </div>
          <div className={`sticky bottom-0 flex shrink-0 justify-end gap-3 border-t border-slate-100 bg-white px-5 py-4 sm:px-6 ${kind === 'specialty' && !isEditing ? 'rounded-b-2xl' : ''}`}>
            <button className="h-10 rounded-lg border border-slate-200 px-4 mc-button-text font-bold text-slate-600 hover:bg-slate-50" disabled={isRoom && busy} onClick={onClose} type="button">Hủy</button>
            <button className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-5 mc-button-text font-bold text-white hover:bg-primary-pressed disabled:cursor-not-allowed disabled:opacity-60" disabled={busy} type="submit"><Save className="h-4 w-4" /> {submitting ? 'Đang lưu...' : isEditing ? 'Lưu thay đổi' : `Thêm ${meta.singular}`}</button>
          </div>
        </form>
    </>
  );

  if (isRoom) {
    return (
      <Modal open panelClassName="medconnect-admin-scope" onClose={onClose} dismissible={!busy} aria-label={isEditing ? 'Cập nhật phòng' : 'Thêm phòng'}>
        {content}
      </Modal>
    );
  }

  return (
    <div aria-modal="true" className="medconnect-admin-scope fixed inset-0 z-[80] flex items-end justify-center bg-slate-950/55 p-0 sm:items-center sm:p-5" role="dialog">
      <div className={`max-h-[94vh] w-full max-w-2xl bg-white shadow-2xl ${kind === 'specialty' && !isEditing ? 'overflow-visible rounded-2xl' : 'overflow-y-auto rounded-t-2xl sm:rounded-2xl'}`}>
        {content}
      </div>
    </div>
  );
}
