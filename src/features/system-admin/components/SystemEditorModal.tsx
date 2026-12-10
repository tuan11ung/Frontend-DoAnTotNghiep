'use client';

import { FormSelect } from '@/src/shared/components/FormSelect';
import { DropdownOption, DropdownResults } from '@/src/shared/components/DropdownOptions';
import { searchIngredients } from '../api/system-admin-api';

import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { Eye, EyeOff, LoaderCircle, Save, Search, UserPlus, X } from 'lucide-react';
import type {
  ArticleItem,
  EditableSection,
  HospitalDetail,
  HospitalSummary,
  HospitalAdminFormValues,
  IngredientItem,
  MedicineItem,
  RankItem,
  ServiceCategoryItem,
  SpecialtyItem,
  SystemResource,
} from '../types';

interface ResourceEditorProps {
  section: EditableSection;
  item?: SystemResource;
  ingredients: IngredientItem[];
  serviceCategories: ServiceCategoryItem[];
  specialties: SpecialtyItem[];
  onSave: (section: EditableSection, payload: Record<string, unknown>) => Promise<void>;
}

type SystemEditorModalProps = { onClose: () => void } & (
  | (ResourceEditorProps & { mode?: 'resource' })
  | { mode: 'hospital-admin'; hospital: HospitalSummary; preview?: boolean; onCreateHospitalAdmin: (values: HospitalAdminFormValues) => Promise<void> }
);

const SECTION_TITLES: Record<EditableSection, { create: string; edit: string }> = {
  ranks: { create: 'Thêm trình độ bác sĩ', edit: 'Sửa trình độ bác sĩ' },
  hospitals: { create: 'Thêm cơ sở y tế', edit: 'Cập nhật cơ sở y tế' },
  specialties: { create: 'Thêm chuyên khoa', edit: 'Cập nhật chuyên khoa' },
  'service-categories': { create: 'Thêm nhóm dịch vụ', edit: 'Cập nhật nhóm dịch vụ' },
  icd10: { create: 'Thêm mã bệnh ICD-10', edit: 'Cập nhật mã bệnh ICD-10' },
  ingredients: { create: 'Thêm hoạt chất', edit: 'Cập nhật hoạt chất' },
  medicines: { create: 'Thêm thuốc', edit: 'Cập nhật thuốc' },
  articles: { create: 'Viết bài sức khỏe', edit: 'Biên tập bài viết' },
};

const inputClass = 'h-11 w-full rounded-lg border border-slate-300 bg-white px-3 mc-control-text hover:enabled:border-slate-400 text-slate-900 outline-none placeholder:text-slate-500 focus:border-primary-pressed focus:ring-4 focus:ring-tint-border disabled:bg-slate-100 disabled:text-slate-600';
const textareaClass = 'w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 mc-control-text text-slate-900 outline-none placeholder:text-slate-500 focus:border-primary-pressed focus:ring-4 focus:ring-tint-border';

function Field({ children, label, required = false, wide = false }: { children: ReactNode; label: string; required?: boolean; wide?: boolean }) {
  return <label className={wide ? 'sm:col-span-2' : ''}><span className="mb-1.5 block mc-form-label font-semibold text-slate-700">{label}{required && <span className="text-rose-600"> *</span>}</span>{children}</label>;
}

function HospitalFields({ item }: { item?: SystemResource }) {
  const hospital = item as HospitalDetail | undefined;
  return (
    <>
      <Field label="Mã cơ sở" required><input className={inputClass} defaultValue={hospital?.code ?? ''} disabled={Boolean(hospital)} maxLength={20} name="code" placeholder="VD: BVCR" required /></Field>
      <Field label="Tên cơ sở" required><input className={inputClass} defaultValue={hospital?.name ?? ''} maxLength={255} name="name" required /></Field>
      <Field label="Tuyến bệnh viện" required><FormSelect label="Tuyến bệnh viện" className={inputClass} defaultValue={hospital?.level ?? 'PROVINCIAL'} name="level" required><option value="CENTRAL">Trung ương</option><option value="PROVINCIAL">Tuyến tỉnh</option><option value="DISTRICT">Tuyến xã</option></FormSelect></Field>
      <Field label="Tỉnh / Thành phố"><input className={inputClass} defaultValue={hospital?.province ?? ''} maxLength={100} name="province" /></Field>
      <Field label="Địa chỉ" wide><input className={inputClass} defaultValue={hospital?.address ?? ''} maxLength={300} name="address" /></Field>
      <Field label="Hotline"><input className={inputClass} defaultValue={hospital?.hotline ?? ''} maxLength={20} name="hotline" /></Field>
      <Field label="Email"><input className={inputClass} defaultValue={hospital?.email ?? ''} maxLength={255} name="email" type="email" /></Field>
      <Field label="Giới thiệu" wide><textarea className={textareaClass} defaultValue={hospital?.introduction ?? ''} name="introduction" rows={3} /></Field>
      <Field label="Bắt đầu buổi sáng" required><input className={inputClass} defaultValue={hospital?.morningStart?.slice(0, 5) ?? '07:00'} name="morningStart" required type="time" /></Field>
      <Field label="Kết thúc buổi sáng" required><input className={inputClass} defaultValue={hospital?.morningEnd?.slice(0, 5) ?? '11:30'} name="morningEnd" required type="time" /></Field>
      <Field label="Bắt đầu buổi chiều" required><input className={inputClass} defaultValue={hospital?.afternoonStart?.slice(0, 5) ?? '13:00'} name="afternoonStart" required type="time" /></Field>
      <Field label="Kết thúc buổi chiều" required><input className={inputClass} defaultValue={hospital?.afternoonEnd?.slice(0, 5) ?? '17:00'} name="afternoonEnd" required type="time" /></Field>
      <Field label="Ngày làm việc" required><input className={inputClass} defaultValue={hospital?.workingDays ?? '1,2,3,4,5,6'} name="workingDays" pattern="[1-7](,[1-7])*" placeholder="1,2,3,4,5,6" required /></Field>
      <Field label="Phút / khung khám" required><input className={inputClass} defaultValue={hospital?.slotMinutes ?? 30} max={120} min={5} name="slotMinutes" required type="number" /></Field>
      <Field label="Tổng số chỗ / khung check-in" required><input className={inputClass} defaultValue={hospital?.slotCapacity ?? 3} max={50} min={1} name="slotCapacity" required step={1} type="number" /></Field>
      <Field label="Tỷ lệ đặt online (%)" required><input className={inputClass} defaultValue={hospital?.onlinePercent ?? 60} max={100} min={0} name="onlinePercent" required step={1} type="number" /></Field>
      <Field label="Số tuần cho đặt trước" required><input className={inputClass} defaultValue={hospital?.bookingWeeksAhead ?? 4} max={12} min={1} name="bookingWeeksAhead" required type="number" /></Field>
      <Field label="Giờ hủy trước lịch" required><input className={inputClass} defaultValue={hospital?.cancelBeforeHours ?? 24} min={0} name="cancelBeforeHours" required type="number" /></Field>
      <Field label="Tỷ lệ hoàn tiền (%)" required><input className={inputClass} defaultValue={hospital?.refundPercent ?? 100} max={100} min={0} name="refundPercent" required step="0.01" type="number" /></Field>
      <Field label="Chính sách đặt / hủy lịch" wide><textarea className={textareaClass} defaultValue={hospital?.policyText ?? ''} name="policyText" rows={4} /></Field>
    </>
  );
}

class IngredientSelectionError extends Error {}

function IngredientSearchResults({ query, onSelect }: { query: string; onSelect: (item: IngredientItem) => void }) {
  const [page, setPage] = useState(0);
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<{ page: number; items: IngredientItem[]; last: boolean } | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      searchIngredients(query.trim(), { page, size: 20, sortDirection: 'ASC' })
        .then(data => { if (active) { setResult({ page, items: data.content, last: data.last }); setError(''); } })
        .catch(cause => { if (active) setError(cause instanceof Error ? cause.message : 'Không thể tìm hoạt chất.'); });
    }, 300);
    return () => { active = false; clearTimeout(timer); };
  }, [query, page, revision]);
  const current = result?.page === page ? result : null;
  return <div className="mt-2 space-y-2">
    {error ? <div role="alert" className="text-sm text-rose-700"><p>{error}</p><button type="button" className="min-h-10 font-semibold underline" onClick={() => { setError(''); setRevision(v => v + 1); }}>Thử lại</button></div>
      : !current ? <p role="status" className="p-2 text-sm text-slate-500">Đang tìm hoạt chất…</p>
      : <><ul className="max-h-48 overflow-y-auto">{current.items.map(item => <li key={item.id}><DropdownOption label={item.name} onClick={() => onSelect(item)} /></li>)}</ul>
        {!current.items.length && <p role="status" className="p-2 text-sm text-slate-500">Không tìm thấy hoạt chất phù hợp.</p>}
        <nav aria-label="Trang kết quả tìm hoạt chất" className="flex items-center justify-between gap-3 text-sm"><button type="button" disabled={page === 0} className="min-h-10 disabled:opacity-40" onClick={() => setPage(v => v - 1)}>Trang trước</button><span>Trang {page + 1}</span><button type="button" disabled={current.last} className="min-h-10 disabled:opacity-40" onClick={() => setPage(v => v + 1)}>Trang sau</button></nav>
      </>}
  </div>;
}

function MedicineIngredients({ medicine, error }: { medicine?: MedicineItem; error?: string }) {
  const nextKey = useRef(medicine?.ingredients.length ?? 0);
  const [rows, setRows] = useState(() => medicine?.ingredients.map((item, key) => ({ key, id: String(item.ingredientId), name: item.ingredientName, strength: item.strength ?? '' })) ?? []);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const searchId = useId();
  const searchInput = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLDivElement>(null);
  return <section className="space-y-3 sm:col-span-2" aria-labelledby="medicine-ingredients-title" aria-describedby={error ? 'medicine-ingredients-error' : undefined}>
    <h3 id="medicine-ingredients-title" className="text-sm font-semibold text-slate-700">Thành phần hoạt chất <span className="text-rose-600">*</span></h3>
    <div className="relative" onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }} onKeyDown={event => {
      if (event.nativeEvent.isComposing) return;
      if (event.key === 'Escape' && open) { event.preventDefault(); event.stopPropagation(); searchInput.current?.focus(); setOpen(false); }
      if (event.key === 'ArrowDown' && event.target === searchInput.current) {
        event.preventDefault();
        if (!open) setOpen(true);
        else results.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
      }
    }}>
      <label htmlFor={searchId} className="sr-only">Tìm hoạt chất theo tên</label>
      <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-500" />
      <input id={searchId} data-add-ingredient ref={searchInput} autoComplete="off" maxLength={255} value={query}
        aria-controls={open ? searchId + '-results' : undefined}
        aria-invalid={Boolean(error)} aria-describedby={error ? 'medicine-ingredients-error' : undefined}
        placeholder="Nhập tên hoạt chất để thêm…" className={inputClass + ' pl-10 pr-11'}
        onFocus={() => setOpen(true)} onClick={() => setOpen(true)} onChange={event => { setQuery(event.target.value); setOpen(true); }}
        onKeyDown={event => { if (event.key === 'Enter' && !event.nativeEvent.isComposing) event.preventDefault(); }} />
      {query && <button type="button" aria-label="Xóa từ khóa tìm hoạt chất" className="absolute top-1/2 right-1 grid size-10 -translate-y-1/2 place-items-center rounded-lg text-slate-500 hover:bg-slate-100" onClick={() => { setQuery(''); searchInput.current?.focus(); }}><X aria-hidden="true" className="size-4" /></button>}
      {open && <DropdownResults ref={results} id={searchId + '-results'} placement="overlay" maxHeight="min(16rem, 30dvh)" className="shadow-lg">
        {!query.trim() ? <p role="status" className="p-3 text-sm text-slate-500">Nhập tên hoạt chất để tìm kiếm.</p>
          : <IngredientSearchResults key={query} query={query} onSelect={item => {
            const key = nextKey.current++;
            setRows(items => [...items, { key, id: String(item.id), name: item.name, strength: '' }]);
            setQuery(''); setOpen(false); searchInput.current?.focus();
          }} />}
      </DropdownResults>}
    </div>
    {rows.map((row, index) => <div key={row.key} className="grid items-end gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
      <input type="hidden" name="ingredientId" value={row.id} />
      <p className="self-center break-words text-sm font-semibold text-slate-900">{row.name || 'Hoạt chất #' + row.id}</p>
      <label className="block text-sm font-semibold text-slate-700">Hàm lượng<input className={inputClass + ' mt-1.5'} name="ingredientStrength" value={row.strength} placeholder="VD: 500mg" onChange={event => setRows(items => items.map(entry => entry.key === row.key ? { ...entry, strength: event.target.value } : entry))} /></label>
      <button type="button" aria-label={'Gỡ hoạt chất ' + (row.name || index + 1)} className="h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm hover:enabled:border-slate-400 font-semibold text-rose-700 hover:bg-rose-50" onClick={() => setRows(items => items.filter(entry => entry.key !== row.key))}>Gỡ</button>
    </div>)}
    {error && <p id="medicine-ingredients-error" role="alert" className="text-sm text-rose-700">{error}</p>}
  </section>;
}

function SectionFields({ section, item, serviceCategories, specialties, ingredientError }: Pick<ResourceEditorProps, 'section' | 'item' | 'ingredients' | 'serviceCategories' | 'specialties'> & { ingredientError?: string }) {
  if (section === 'ranks') {
    const rank = item as RankItem | undefined;
    return <>
      <Field label="Mã trình độ" required><input className={inputClass} defaultValue={rank?.code ?? ''} maxLength={20} name="code" required /></Field>
      <Field label="Tên trình độ" required><input className={inputClass} defaultValue={rank?.name ?? ''} maxLength={100} name="name" required /></Field>
      <Field label="Thứ tự / Bậc chuyên môn" required><input className={inputClass} defaultValue={rank?.rankOrder ?? 1} min={1} max={2147483647} name="rankOrder" required step={1} type="number" /></Field>
    </>;
  }
  if (section === 'hospitals') return <HospitalFields item={item} />;
  if (section === 'specialties') {
    const value = item as SpecialtyItem | undefined;
    return <><Field label="Mã chuyên khoa" required><input className={inputClass} defaultValue={value?.code ?? ''} maxLength={20} name="code" required /></Field><Field label="Tên chuyên khoa" required><input className={inputClass} defaultValue={value?.name ?? ''} maxLength={255} name="name" required /></Field><Field label="Mô tả" wide><textarea className={textareaClass} defaultValue={value?.description ?? ''} name="description" rows={5} /></Field></>;
  }
  if (section === 'service-categories') {
    const value = item as ServiceCategoryItem | undefined;
    return <><Field label="Mã nhóm" required><input className={inputClass} defaultValue={value?.code ?? ''} maxLength={20} name="code" required /></Field><Field label="Tên nhóm" required><input className={inputClass} defaultValue={value?.name ?? ''} maxLength={255} name="name" required /></Field><Field label="Nhóm cha" wide><FormSelect label="Nhóm cha" className={inputClass} defaultValue={value?.parentId ?? ''} name="parentId"><option value="">— Danh mục gốc —</option>{serviceCategories.filter((entry) => entry.id !== value?.id).map((entry) => <option key={entry.id} value={entry.id}>{entry.code} · {entry.name}</option>)}</FormSelect></Field></>;
  }
  if (section === 'icd10') {
    const value = item as { code?: string; name?: string } | undefined;
    return <><Field label="Mã ICD-10" required><input className={inputClass} defaultValue={value?.code ?? ''} maxLength={10} name="code" placeholder="VD: A00.0" required /></Field><Field label="Tên bệnh / Chẩn đoán" required><input className={inputClass} defaultValue={value?.name ?? ''} maxLength={255} name="name" required /></Field></>;
  }
  if (section === 'ingredients') {
    const value = item as IngredientItem | undefined;
    return <Field label="Tên hoạt chất" required wide><input className={inputClass} defaultValue={value?.name ?? ''} maxLength={255} name="name" required /></Field>;
  }
  if (section === 'medicines') {
    const value = item as MedicineItem | undefined;
    return <><Field label="Mã thuốc" required><input className={inputClass} defaultValue={value?.code ?? ''} maxLength={30} name="code" required /></Field><Field label="Tên thuốc" required><input className={inputClass} defaultValue={value?.name ?? ''} maxLength={255} name="name" required /></Field><Field label="Hàm lượng tổng"><input className={inputClass} defaultValue={value?.strength ?? ''} maxLength={50} name="strength" /></Field><Field label="Đường dùng"><input className={inputClass} defaultValue={value?.route ?? ''} maxLength={30} name="route" placeholder="Uống, tiêm, bôi..." /></Field><MedicineIngredients medicine={value} error={ingredientError} /><Field label="Trạng thái" wide><label className="flex h-11 items-center gap-3 rounded-lg border border-slate-200 px-3 text-sm font-semibold text-slate-700"><input className="h-4 w-4 accent-emerald-600" defaultChecked={value?.active ?? true} name="active" type="checkbox" /> Cho phép sử dụng thuốc</label></Field></>;
  }
  const value = item as ArticleItem | undefined;
  return <><Field label="Tiêu đề" required wide><input className={inputClass} defaultValue={value?.title ?? ''} maxLength={255} name="title" required /></Field><Field label="Chuyên khoa"><FormSelect label="Chuyên khoa" className={inputClass} defaultValue={value?.specialtyId ?? ''} name="specialtyId"><option value="">— Tin sức khỏe chung —</option>{specialties.map((entry) => <option key={entry.id} value={entry.id}>{entry.code} · {entry.name}</option>)}</FormSelect></Field><Field label="Ảnh đại diện JPEG"><input accept="image/jpeg" className={`${inputClass} py-2`} name="thumbnailFile" type="file" /><p className="mt-1.5 text-xs text-slate-500">Tối đa 5 MB. Bỏ trống để giữ ảnh hiện tại.</p></Field><Field label="Tóm tắt" wide><input className={inputClass} defaultValue={value?.summary ?? ''} maxLength={500} name="summary" /></Field><Field label="Nội dung bài viết" required wide><textarea className={textareaClass} defaultValue={value?.content ?? ''} name="content" required rows={12} /></Field></>;
}

function optionalText(form: FormData, key: string) {
  const value = String(form.get(key) ?? '').trim();
  return value || undefined;
}

function buildPayload(section: EditableSection, item: SystemResource | undefined, form: FormData) {
  const id = item?.id;
  if (section === 'hospitals') {
    const payload: Record<string, unknown> = {
      name: String(form.get('name') ?? '').trim(), level: form.get('level'), province: optionalText(form, 'province'), address: optionalText(form, 'address'), hotline: optionalText(form, 'hotline'), email: optionalText(form, 'email'), introduction: optionalText(form, 'introduction'), morningStart: form.get('morningStart'), morningEnd: form.get('morningEnd'), afternoonStart: form.get('afternoonStart'), afternoonEnd: form.get('afternoonEnd'), workingDays: form.get('workingDays'), slotMinutes: Number(form.get('slotMinutes')), slotCapacity: Number(form.get('slotCapacity')), onlinePercent: Number(form.get('onlinePercent')), bookingWeeksAhead: Number(form.get('bookingWeeksAhead')), cancelBeforeHours: Number(form.get('cancelBeforeHours')), refundPercent: Number(form.get('refundPercent')), policyText: optionalText(form, 'policyText'),
    };
    if (id) payload.id = id;
    else payload.code = String(form.get('code') ?? '').trim();
    return payload;
  }
  if (section === 'ranks') {
    const code = String(form.get('code') ?? '').trim();
    const name = String(form.get('name') ?? '').trim();
    const rankOrder = Number(form.get('rankOrder'));
    if (!code || !name || !Number.isInteger(rankOrder) || rankOrder < 1 || rankOrder > 2147483647) throw new Error('Nhập mã, tên và bậc trình độ là số nguyên dương hợp lệ.');
    return { ...(id ? { id } : {}), code, name, rankOrder };
  }
  if (section === 'specialties') return { ...(id ? { id } : {}), code: String(form.get('code')).trim(), name: String(form.get('name')).trim(), description: optionalText(form, 'description') };
  if (section === 'service-categories') return { ...(id ? { id } : {}), parentId: optionalText(form, 'parentId') ? Number(form.get('parentId')) : undefined, code: String(form.get('code')).trim(), name: String(form.get('name')).trim() };
  if (section === 'icd10') return { ...(id ? { id } : {}), code: String(form.get('code')).trim(), name: String(form.get('name')).trim() };
  if (section === 'ingredients') return { ...(id ? { id } : {}), name: String(form.get('name')).trim() };
  if (section === 'medicines') {
    const ids = form.getAll('ingredientId');
    const strengths = form.getAll('ingredientStrength');
    const ingredients = ids.map((id, index) => ({ ingredientId: Number(id), strength: String(strengths[index] ?? '').trim() || undefined }));
    if (!ingredients.length || ingredients.some(entry => !Number.isInteger(entry.ingredientId) || entry.ingredientId <= 0)) throw new IngredientSelectionError('Chọn hoạt chất cho từng dòng hoặc gỡ dòng không sử dụng. Thuốc cần ít nhất một hoạt chất.');
    return { ...(id ? { id } : {}), code: String(form.get('code')).trim(), name: String(form.get('name')).trim(), strength: optionalText(form, 'strength'), route: optionalText(form, 'route'), active: form.get('active') === 'on', ingredients };
  }
  const thumbnailFile = form.get('thumbnailFile');
  if (thumbnailFile instanceof File && thumbnailFile.size > 5 * 1024 * 1024) throw new Error('Ảnh đại diện không được vượt quá 5 MB.');
  return { ...(id ? { id } : {}), specialtyId: optionalText(form, 'specialtyId') ? Number(form.get('specialtyId')) : undefined, title: String(form.get('title')).trim(), summary: optionalText(form, 'summary'), content: String(form.get('content')).trim(), thumbnailFile: thumbnailFile instanceof File && thumbnailFile.size > 0 ? thumbnailFile : undefined };
}

function HospitalAdminFields({ hospital, preview = false }: { hospital: HospitalSummary; preview?: boolean }) {
  const [showPassword, setShowPassword] = useState(false);
  return (
    <>
      <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 sm:col-span-2">
        <p className="text-sm font-bold text-slate-900">{hospital.name}</p>
        <p className="mt-1 text-xs text-slate-500">Mã cơ sở: {hospital.code} · Vai trò: Quản trị cơ sở</p>
      </div>
      <p className="text-sm text-slate-500 sm:col-span-2">{preview ? 'Bản xem trước — thông tin nhập ở đây chưa tạo tài khoản thực tế.' : 'Tài khoản mới được cấp quyền quản trị cho cơ sở y tế này.'}</p>
      <Field label="Họ và tên" required><input autoComplete="name" className={inputClass} maxLength={100} name="fullName" required /></Field>
      <Field label="Email cơ quan" required><input autoComplete="off" className={inputClass} maxLength={100} name="corporateEmail" placeholder="admin@benhvien.vn" required type="email" /><span className="mt-1.5 block text-xs text-slate-500">Dùng để đăng nhập. Không sử dụng Gmail.</span></Field>
      <Field label="Mã nhân viên" required><input autoComplete="off" className={inputClass} maxLength={20} name="staffCode" placeholder="VD: ADMIN001" required /></Field>
      <Field label="Giới tính" required><FormSelect label="Giới tính" className={inputClass} defaultValue="" name="gender" required><option disabled value="">Chọn giới tính</option><option value="MALE">Nam</option><option value="FEMALE">Nữ</option><option value="OTHER">Khác</option></FormSelect></Field>
      <div className="sm:col-span-2">
        <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor="hospital-admin-password">Mật khẩu ban đầu <span className="text-rose-600">*</span></label>
        <div className="relative">
          <input aria-describedby="hospital-admin-password-hint" autoComplete="new-password" className={`${inputClass} pr-12`} id="hospital-admin-password" maxLength={255} minLength={8} name="initialPassword" required type={showPassword ? 'text' : 'password'} />
          <button aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'} aria-pressed={showPassword} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-slate-500 hover:text-slate-800" onClick={() => setShowPassword((value) => !value)} type="button">{showPassword ? <EyeOff aria-hidden="true" className="h-4 w-4" /> : <Eye aria-hidden="true" className="h-4 w-4" />}</button>
        </div>
        <p className="mt-1.5 text-xs text-slate-500" id="hospital-admin-password-hint">Ít nhất 8 ký tự, gồm chữ cái và chữ số. Bàn giao mật khẩu ban đầu cho quản trị viên.</p>
      </div>
    </>
  );
}

function buildHospitalAdminValues(form: FormData): HospitalAdminFormValues {
  const corporateEmail = String(form.get('corporateEmail') ?? '').trim().toLowerCase();
  const fullName = String(form.get('fullName') ?? '').trim();
  const staffCode = String(form.get('staffCode') ?? '').trim().toUpperCase();
  const initialPassword = String(form.get('initialPassword') ?? '');
  const gender = String(form.get('gender') ?? '');
  if (!fullName || !staffCode) throw new Error('Vui lòng nhập họ tên và mã nhân viên, không chỉ khoảng trắng.');
  if (!/^(?![A-Z0-9._%+-]+@gmail\.com$)[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(corporateEmail)) {
    throw new Error('Vui lòng nhập email cơ quan hợp lệ, không sử dụng Gmail.');
  }
  if (initialPassword.length < 8 || !/[A-Za-z]/.test(initialPassword) || !/\d/.test(initialPassword)) {
    throw new Error('Mật khẩu cần ít nhất 8 ký tự, gồm chữ cái và chữ số.');
  }
  if (gender !== 'MALE' && gender !== 'FEMALE' && gender !== 'OTHER') throw new Error('Vui lòng chọn giới tính.');
  return { corporateEmail, fullName, staffCode, initialPassword, gender };
}

export function SystemEditorModal(props: SystemEditorModalProps) {
  const { onClose } = props;
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [ingredientError, setIngredientError] = useState('');
  const submitting = useRef(false);
  const panel = useRef<HTMLDivElement>(null);
  const isHospitalAdmin = props.mode === 'hospital-admin';
  const title = isHospitalAdmin ? 'Cấp tài khoản quản trị' : props.item ? SECTION_TITLES[props.section].edit : SECTION_TITLES[props.section].create;

  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    panel.current?.querySelector<HTMLElement>('input:not(:disabled):not([type="hidden"]), select:not(:disabled), button')?.focus();
    return () => previous?.focus();
  }, []);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      if (!submitting.current) onClose();
    }
    if (event.key !== 'Tab') return;
    const focusable = panel.current?.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled):not([type="hidden"]), select:not(:disabled), textarea:not(:disabled), [href]');
    if (!focusable?.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    setSaving(true);
    setError('');
    setIngredientError('');
    try {
      const form = new FormData(event.currentTarget);
      if (props.mode === 'hospital-admin') {
        if (props.hospital.status !== 'ACTIVE') throw new Error('Không thể cấp tài khoản cho cơ sở đang tạm ngừng.');
        await props.onCreateHospitalAdmin(buildHospitalAdminValues(form));
      } else {
        await props.onSave(props.section, buildPayload(props.section, props.item, form));
      }
    } catch (caught) {
      if (caught instanceof IngredientSelectionError) {
        setIngredientError(caught.message);
        requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>('[data-missing-ingredient] button, [data-add-ingredient]')?.focus());
      } else setError(caught instanceof Error ? caught.message : 'Không thể lưu dữ liệu.');
    } finally {
      submitting.current = false;
      setSaving(false);
    }
  };

  return (
    <div aria-labelledby="system-editor-title" className="medconnect-admin-scope fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/55 p-4" onKeyDown={handleKeyDown} role="dialog" aria-modal="true">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl" ref={panel}>
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6"><div><h2 className="mc-dialog-title font-extrabold text-slate-950" id="system-editor-title">{title}</h2><p className="mt-1 mc-caption text-slate-600">Các trường có dấu * là bắt buộc.</p></div><button aria-label="Đóng" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50" disabled={saving} onClick={onClose} type="button"><X className="h-5 w-5" /></button></div>
        <form className="min-h-0 flex-1 overflow-y-auto" onSubmit={submit}>
          <fieldset className="grid gap-4 px-5 py-5 disabled:opacity-70 sm:grid-cols-2 sm:px-6" disabled={saving}>{props.mode === 'hospital-admin' ? <HospitalAdminFields hospital={props.hospital} preview={props.preview} /> : <SectionFields {...props} ingredientError={ingredientError} />}</fieldset>
          {error && <p className="mx-5 mb-3 rounded-lg bg-rose-50 px-4 py-3 mc-body font-semibold text-rose-700 sm:mx-6" role="alert">{error}</p>}
          <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50 px-5 py-4 sm:px-6"><button className="h-10 rounded-lg border border-slate-200 bg-white px-4 mc-button-text font-bold text-slate-600 hover:bg-slate-50" disabled={saving} onClick={onClose} type="button">Hủy</button><button className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 mc-button-text font-bold text-white hover:bg-primary-pressed disabled:opacity-60" disabled={saving} type="submit">{saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : isHospitalAdmin ? <UserPlus className="h-4 w-4" /> : <Save className="h-4 w-4" />}{saving ? 'Đang xử lý...' : isHospitalAdmin ? 'Cấp tài khoản' : 'Lưu thay đổi'}</button></div>
        </form>
      </div>
    </div>
  );
}
