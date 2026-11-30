'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { receptionButton, receptionError } from './reception-ui';
export { receptionField, receptionButton, receptionCard, receptionError } from './reception-ui';
import { ToastMessage } from '@/src/shared/components/ToastMessage';
import { RadioButton } from '@/src/shared/components/RadioButton';
import { Modal } from '@/src/shared/components/Modal';
import { ReceptionEmergencyAction } from '@/src/features/doctor-emergency/ReceptionEmergencyAction';
import { UserCheck, UsersRound } from 'lucide-react';
import { AutoSearchBar } from '@/src/shared/components/AutoSearchBar';
import { AdminListPanel, AdminListToolbar } from '@/src/shared/components/admin-table/AdminListPanel';
import { AdminTable, AdminTableColumns } from '@/src/shared/components/admin-table/AdminTable';
import { AdminDetailRow } from '@/src/shared/components/admin-table/AdminDetailRow';
import { AdminTableAction } from '@/src/shared/components/admin-table/AdminTableAction';
import { PaginationBar } from '@/src/shared/components/pagination';
import { useRouter, useSearchParams } from 'next/navigation';
import { ReceptionBooking } from './ReceptionBooking';
import { type ReceptionPatient, type ReceptionPatientCreated } from '../api/reception-api';
import { bookingToday } from '@/src/features/booking/utils/booking-dates';
import { useReceptionData } from '../ReceptionDataProvider';
import { DateInput } from '@/src/shared/components/DateInput';
import { formatDisplayDate } from '@/src/shared/utils/date-format';






export function ReceptionRegistration({ lookupOnly }: { lookupOnly: boolean }) {
  const { api: receptionApi, href, demo } = useReceptionData();
  const router = useRouter();
  const params = useSearchParams(); const patientCode = params.get('patientCode');
  const [keyword, setKeyword] = useState(patientCode ?? ''); const [results, setResults] = useState<ReceptionPatient[] | null>(null);
  const [appliedKeyword, setAppliedKeyword] = useState(patientCode ?? '');
  const [patient, setPatient] = useState<ReceptionPatient | null>(null); const [error, setError] = useState('');
  const [nextPatient, setNextPatient] = useState<ReceptionPatient | null>(null);
  const [busy, setBusy] = useState(false); const [creating, setCreating] = useState(false);
  const [choosingPatient, setChoosingPatient] = useState(true);
  const bookingVisible = !lookupOnly && Boolean(patient) && !choosingPatient;
  const [notice, setNotice] = useState('');
  const [resultPage, setResultPage] = useState<{ page: number; last: boolean; totalElements: number } | null>(null);
  const searchController = useRef<AbortController | null>(null);
  const newProfileEdited = useRef(false);
  function switchProfileTab(create: boolean) {
    if (creating === create) return true;
    if (creating && !create && newProfileEdited.current &&
        !window.confirm('Bỏ thông tin hồ sơ mới chưa lưu để quay lại tìm kiếm?')) return false;
    newProfileEdited.current = false;
    setCreating(create);
    return true;
  }
  const failedPage = useRef(0);
  const searching = useRef(false);
  useEffect(() => () => searchController.current?.abort(), []);
  useEffect(() => {
    if (!patientCode || lookupOnly) return;
    const controller = new AbortController(); searchController.current = controller;
    receptionApi.patients(patientCode, controller.signal).then(items => { if (!controller.signal.aborted) { setResults(items); const match = items.find(item => item.patientCode === patientCode) ?? null; setPatient(match); setChoosingPatient(!match); } }).catch(e => { if (!controller.signal.aborted) setError(receptionError(e)); });
    return () => controller.abort();
  }, [patientCode, lookupOnly, receptionApi]);
  function resetSearch(value: string) {
    if (value.trim() === keyword.trim()) { setKeyword(value); return; }
    searchController.current?.abort(); searching.current = false;
    setAppliedKeyword(''); setKeyword(value); setResults(null); setResultPage(null); setBusy(false); setError(''); setCreating(false);
  }
  function confirmPatient(item: ReceptionPatient) {
    if (patient && patient.id !== item.id) {
      setNextPatient(item);
      return;
    }
    selectPatient(item);
  }
  function selectPatient(item: ReceptionPatient) {
    setNextPatient(null);
    setPatient(item);
    setCreating(false);
    setChoosingPatient(false);
  }
  function choosePatient() {
    setChoosingPatient(true);
    requestAnimationFrame(() => document.getElementById('reception-patient-search')?.focus());
  }
  const searchPage = useCallback(async (page: number, searchKeyword = appliedKeyword) => {
    if (searching.current) return;
    failedPage.current = page;
    const controller = new AbortController(); searchController.current?.abort(); searchController.current = controller;
    searching.current = true; setBusy(true); setError('');
    try {
      const data = await receptionApi.patientsPage(searchKeyword, page, controller.signal);
      if (controller.signal.aborted) return;
      setResults(data.content);
      setResultPage({ page: data.page, last: data.last, totalElements: data.totalElements });
    } catch (e) { if (!controller.signal.aborted) setError(receptionError(e)); }
    finally { if (!controller.signal.aborted) { searching.current = false; setBusy(false); } }
  }, [appliedKeyword, receptionApi]);
  const search = useCallback((value: string) => {
    setAppliedKeyword(value);
    if (value.length < 2) return;
    void searchPage(0, value);
  }, [searchPage]);

  return <AdminListPanel title="Đăng ký tại quầy" headingLevel="h1" className="overflow-visible" icon={<UsersRound className="size-5" />} headerContent={!bookingVisible ? <div className="min-w-0 basis-full space-y-3">      <div role="tablist" aria-label="Hồ sơ bệnh nhân" className="flex flex-wrap gap-2">
      {([{ id: 'search', label: 'Tìm hồ sơ bệnh nhân', selected: !creating }, { id: 'create', label: 'Tạo hồ sơ bệnh nhân mới', selected: creating }] as const).map(tab => (
        <button key={tab.id} id={`patient-${tab.id}-tab`} type="button" role="tab" aria-selected={tab.selected} aria-controls={`patient-${tab.id}-panel`} tabIndex={tab.selected ? 0 : -1}
          onClick={() => switchProfileTab(tab.id === 'create')}
          onKeyDown={event => {
            if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
            event.preventDefault();
            const next = event.key === 'Home' ? false : event.key === 'End' ? true : !creating;
            if (!switchProfileTab(next)) return;
            document.getElementById(`patient-${next ? 'create' : 'search'}-tab`)?.focus();
          }}
          className={`rounded-lg px-4 py-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${tab.selected ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'}`}
        >{tab.label}</button>
      ))}
    </div>
{!creating && <AdminListToolbar compact className="min-w-0 border-0 bg-transparent p-0 sm:px-0">
      <AutoSearchBar id="reception-patient-search" aria-label="Tìm hồ sơ bệnh nhân" placeholder="Tìm tên, mã bệnh nhân, CCCD hoặc số điện thoại" className="min-w-0 flex-1" autoFocus maxLength={255}
        value={keyword} appliedValue={appliedKeyword} onValueChange={resetSearch} onSearch={search} aria-describedby="reception-patient-search-hint" />
      <p id="reception-patient-search-hint" className="basis-full text-xs text-slate-500">Nhập ít nhất 2 ký tự để tìm và đối chiếu hồ sơ.</p>
    </AdminListToolbar>}</div> : undefined}>
    <div className="space-y-4 p-4 sm:p-5">
    {!nextPatient && <ToastMessage durationMs={5000} message={notice} onDismiss={() => setNotice('')} />}
    <Modal open={Boolean(nextPatient)} size="lg" aria-label="Đổi bệnh nhân đăng ký khám" aria-describedby="reception-switch-patient-description" onClose={() => setNextPatient(null)}>
      {nextPatient && <>
        <div className="min-h-0 space-y-4 overflow-y-auto p-5 sm:p-6">
          <h2 className="text-lg font-bold text-slate-900">Đổi bệnh nhân đăng ký khám?</h2>
          <dl className="space-y-2 rounded-lg bg-slate-50 p-3 text-sm [overflow-wrap:anywhere]">
            <div><dt className="text-slate-600">Hồ sơ đang đăng ký</dt><dd className="font-semibold">{patient?.fullName}<span className="mt-1 block text-sm font-normal text-slate-600">{patient?.patientCode} · Ngày sinh: {formatDisplayDate(patient?.dob)}</span></dd></div>
            <div><dt className="text-slate-600">Hồ sơ muốn chuyển sang</dt><dd className="font-semibold">{nextPatient.fullName}<span className="mt-1 block text-sm font-normal text-slate-600">{nextPatient.patientCode} · Ngày sinh: {formatDisplayDate(nextPatient.dob)}</span></dd></div>
          </dl>
          <p id="reception-switch-patient-description" className="text-sm leading-relaxed text-slate-600">
            Khi chuyển hồ sơ, các lựa chọn đăng ký khám chưa lưu của bệnh nhân hiện tại sẽ bị bỏ.
          </p>
          <ToastMessage durationMs={5000} message={notice} onDismiss={() => setNotice('')} />
        </div>
        <footer className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-slate-200 px-5 py-3 sm:px-6">
          <button type="button" className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50" onClick={() => setNextPatient(null)}>Giữ hồ sơ hiện tại</button>
          <button type="button" className={receptionButton} onClick={() => selectPatient(nextPatient)}>Chuyển hồ sơ</button>
        </footer>
      </>}
    </Modal>
    <div hidden={bookingVisible} className="space-y-4">
      {patient && !creating && !lookupOnly && <aside className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3">
        <div className="min-w-0"><p className="text-sm font-semibold text-slate-600">Đăng ký đang mở tại quầy</p><strong className="break-words text-slate-900">{patient.fullName}</strong><p className="mt-1 break-words text-sm text-slate-600">{patient.patientCode} · Ngày sinh: {formatDisplayDate(patient.dob)}</p></div>
        <button type="button" className="min-h-11 rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100 focus-visible:outline-2 focus-visible:outline-blue-600" onClick={() => setChoosingPatient(false)}>Tiếp tục phiên đăng ký</button>
      </aside>}
    {!creating && <div id="patient-search-panel" role="tabpanel" aria-labelledby="patient-search-tab" className="space-y-6"><section className="space-y-4">
    {error && <div role="alert" className="text-sm text-rose-700"><p id="reception-search-error">{error}</p><button type="button" className="py-2 font-semibold underline" disabled={busy} onClick={() => void searchPage(failedPage.current)}>Thử lại</button></div>}
    {busy && <p role="status" className="text-sm text-slate-600">Đang tải hồ sơ…</p>}
    {results && <div className="border-t border-slate-200 pt-4"><h3 className="font-semibold">Kết quả tìm kiếm</h3></div>}
    {results?.length === 0 && <p role="status" className="text-sm text-slate-500">Không tìm thấy hồ sơ. Kiểm tra lại định danh hoặc tạo hồ sơ mới.</p>}
    {Boolean(results?.length) && <p role="status" className="text-sm text-slate-600">Tìm thấy {resultPage?.totalElements ?? results?.length} hồ sơ phù hợp.</p>}
    {Boolean(results?.length) && <AdminTable stickyActions label="Danh sách hồ sơ bệnh nhân" maxHeight="min(55dvh, 36rem)"><table className="w-full min-w-[880px] text-left text-sm">
      <AdminTableColumns fixedLastColumn widths={[240,150,180,150,80]} /><thead><tr>{['Bệnh nhân', 'Ngày sinh', 'CCCD', 'Điện thoại', 'Thao tác'].map(label => <th scope="col" key={label} className="whitespace-nowrap px-4 py-3">{label}</th>)}</tr></thead>
      <tbody className="divide-y divide-slate-100">{results?.map(item => <AdminDetailRow key={item.id} title="Chi tiết hồ sơ bệnh nhân" disabled={busy}
        fields={[["Họ tên", item.fullName], ["Mã bệnh nhân", item.patientCode], ["Ngày sinh", formatDisplayDate(item.dob)], ["Giới tính", item.gender === 'FEMALE' ? 'Nữ' : item.gender === 'MALE' ? 'Nam' : 'Khác'], ["CCCD", item.maskedNationalId], ["Điện thoại", item.maskedPhone], ["BHYT", item.insuranceNo], ["Địa chỉ", item.address]]}>
        <td className="px-4 py-4"><p className="font-semibold">{item.fullName || '-'}</p><p className="mt-1 text-xs text-slate-500">{item.patientCode || '-'}</p>{demo && <ReceptionEmergencyAction patientId={'patient-' + item.id} />}</td>
        <td className="px-4 py-4">{formatDisplayDate(item.dob) || '-'}</td><td className="px-4 py-4">{item.maskedNationalId || '-'}</td><td className="px-4 py-4">{item.maskedPhone || '-'}</td>
        <td className="px-4 py-4 text-center"><AdminTableAction label="Chọn hồ sơ" icon={<UserCheck />} disabled={busy} onClick={() => { if (lookupOnly) router.push(href('registration', {patientCode: item.patientCode})); else confirmPatient(item); }} /></td>
      </AdminDetailRow>)}</tbody></table></AdminTable>}
    {resultPage && <PaginationBar ariaLabel="Phân trang hồ sơ bệnh nhân" currentPage={resultPage.page + 1} totalPages={Math.ceil(resultPage.totalElements / 20)} disabled={busy} onPrevious={() => void searchPage(resultPage.page - 1)} onNext={() => void searchPage(resultPage.page + 1)} />}
    {results?.length === 0 && <button type="button" className="text-sm font-bold text-blue-700" onClick={() => { setCreating(true); document.getElementById('patient-create-tab')?.focus(); }}>Tạo hồ sơ bệnh nhân mới</button>}
  </section></div>}
    {creating && <section id="patient-create-panel" role="tabpanel" aria-labelledby="patient-create-tab" onChange={() => { newProfileEdited.current = true; }} className="max-w-3xl space-y-3">
      <div className="space-y-1"><h2 className="text-lg font-bold text-slate-900">Tạo hồ sơ bệnh nhân mới</h2><p className="text-sm text-slate-600">Các trường có dấu <span className="font-semibold text-rose-600">*</span> là bắt buộc.</p></div>
      <CreateReceptionPatient initialNationalId={/^\d{12}$/.test(keyword.trim()) ? keyword.trim() : ''} onCreated={({ createdAccount, ...item }) => { newProfileEdited.current = false; searchController.current?.abort(); searching.current = false; setBusy(false); setResultPage(null); setResults([item]); setKeyword(item.patientCode); setCreating(false); confirmPatient(item); setNotice(createdAccount?.username && createdAccount.initialPassword
        ? `${demo ? 'Demo · ' : ''}Tạo hồ sơ và tài khoản bệnh nhân thành công.
Tên đăng nhập: ${createdAccount.username}
Mật khẩu: ${createdAccount.initialPassword}`
        : 'Tạo hồ sơ bệnh nhân thành công.'); }} />
    </section>}</div>
    {patient && !lookupOnly && <ReceptionBooking key={patient.id} patient={patient} visible={bookingVisible} onChangePatient={choosePatient} onBooked={patientName => {
      setPatient(null);
      choosePatient();
      resetSearch('');
      setNotice(`Đã đăng ký cho bệnh nhân ${patientName} thành công`);
      router.replace(href('registration'));
    }} />}
  </div></AdminListPanel>;
}

function CreateReceptionPatient({ initialNationalId, onCreated }: { initialNationalId: string; onCreated: (patient: ReceptionPatientCreated) => void }) {
  const { api: receptionApi } = useReceptionData();
  const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const submitting = useRef(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const form = event.currentTarget;
    const input = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value]));
    const text = (key: string) => String(input[key] ?? '');
    const phone = text('phone').replace(/[\s.-]/g, '');
    let validationError = '';
    if (!text('fullName')) validationError = 'Vui lòng nhập họ và tên.';
    else if (text('fullName').length > 100) validationError = 'Họ và tên không được vượt quá 100 ký tự.';
    else if (!/^\d{4}-\d{2}-\d{2}$/.test(text('dob')) || formatDisplayDate(text('dob')) === '—') validationError = 'Vui lòng nhập ngày sinh hợp lệ.';
    else if (text('dob') >= bookingToday()) validationError = 'Ngày sinh phải là một ngày trong quá khứ.';
    else if (!/^\d{12}$/.test(text('nationalId'))) validationError = 'CCCD phải gồm đúng 12 chữ số.';
    else if (phone && !/^(?:\+84|84|0)(?:3|5|7|8|9)\d{8}$/.test(phone)) validationError = 'Số điện thoại không đúng định dạng.';
    else if (!['MALE', 'FEMALE', 'OTHER'].includes(text('gender'))) validationError = 'Vui lòng chọn giới tính.';
    else if (text('address').length > 300) validationError = 'Địa chỉ không được vượt quá 300 ký tự.';
    else if (text('insuranceNo').length > 20) validationError = 'Số thẻ bảo hiểm không được vượt quá 20 ký tự.';
    if (validationError) { setError(validationError); return; }
    submitting.current = true; setBusy(true); setError('');
    try {
      const payload = Object.fromEntries(Object.entries({ ...input, phone }).map(([key, value]) => [key, value || null]));
      const created = await receptionApi.createPatient(payload);
      onCreated(created);
    } catch (e) { setError(receptionError(e)); }
    finally { submitting.current = false; setBusy(false); }
  }
  const fieldClass = 'mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm disabled:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600';
  return <form onSubmit={submit} className="border-t border-slate-200 pt-3">
    <fieldset disabled={busy} className="min-w-0 space-y-3">
      <legend className="sr-only">Thông tin hồ sơ bệnh nhân mới</legend>
            <div className="min-w-0">
              <label htmlFor="reception-patient-fullName" className="text-sm font-semibold">Họ và tên <span aria-hidden="true" className="text-rose-600">*</span></label>
              <input id="reception-patient-fullName" name="fullName" type="text" required maxLength={255} className={fieldClass} />
            </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="min-w-0">
              <label htmlFor="reception-patient-dob" className="text-sm font-semibold">Ngày sinh <span aria-hidden="true" className="text-rose-600">*</span></label>
              <DateInput purpose="birth-date" id="reception-patient-dob" name="dob" value={birthDate} onChange={setBirthDate} max={bookingToday()} className={`${fieldClass} pr-11`} submitIso />
            </div>
            <div role="group" aria-labelledby="reception-patient-gender-label" className="min-w-0">
              <p id="reception-patient-gender-label" className="text-sm font-semibold">Giới tính <span aria-hidden="true" className="text-rose-600">*</span></p>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {([['MALE', 'Nam'], ['FEMALE', 'Nữ'], ['OTHER', 'Khác']] as const).map(([value, label]) => (
                  <RadioButton key={value} label={label} name="gender" value={value} defaultChecked={value === 'MALE'} disabled={busy} required className="min-h-10 [&>input]:opacity-0 [&>span]:px-3" />
                ))}
              </div>
            </div>
          </div>
            <div className="min-w-0">
              <label htmlFor="reception-patient-nationalId" className="text-sm font-semibold">Số CCCD <span aria-hidden="true" className="text-rose-600">*</span></label>
              <input id="reception-patient-nationalId" name="nationalId" type="text" inputMode="numeric" defaultValue={initialNationalId} required maxLength={12} className={fieldClass} />
            </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {([['phone', 'Số điện thoại', 'tel', 255], ['insuranceNo', 'Số thẻ BHYT', 'text', 20]] as const).map(([name, label, type, maxLength]) => <div key={name} className="min-w-0">
              <label htmlFor={`reception-patient-${name}`} className="text-sm font-semibold">{label}</label>
              <input id={`reception-patient-${name}`} name={name} type={type} maxLength={maxLength} className={fieldClass} />
            </div>)}
          </div>
          <div className="min-w-0">
            <label htmlFor="reception-patient-address" className="text-sm font-semibold">Địa chỉ</label>
            <input id="reception-patient-address" name="address" type="text" maxLength={300} className={fieldClass} />
          </div>
      {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3">
        <p className="text-sm text-slate-600">Đối chiếu giấy tờ bệnh nhân trước khi lưu hồ sơ.</p>
        <button type="submit" className={`${receptionButton} min-h-10 w-full py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:w-auto`}>{busy ? 'Đang tạo…' : 'Xác nhận tạo hồ sơ'}</button>
      </div>
    </fieldset>
  </form>;
}
