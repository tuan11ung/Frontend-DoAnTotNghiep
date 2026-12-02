'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { receptionButton, receptionError } from './reception-ui';
export { receptionField, receptionButton, receptionCard, receptionError } from './reception-ui';
import { ToastMessage } from '@/src/shared/components/ToastMessage';
import { RadioButton } from '@/src/shared/components/RadioButton';
import { ReceptionDialog } from './ReceptionDialog';
import { ReceptionEmergencyAction } from '@/src/features/doctor-emergency/ReceptionEmergencyAction';
import { CalendarPlus, UsersRound } from 'lucide-react';
import { AdminTableAction } from '@/src/shared/components/admin-table/AdminTableAction';
import { AutoSearchBar } from '@/src/shared/components/AutoSearchBar';
import { AdminListPanel, AdminListToolbar } from '@/src/shared/components/admin-table/AdminListPanel';
import { AdminTable, AdminTableColumns } from '@/src/shared/components/admin-table/AdminTable';
import { AdminDetailRow } from '@/src/shared/components/admin-table/AdminDetailRow';
import { DataTablePagination } from '@/src/shared/components/pagination';
import { useRouter, useSearchParams } from 'next/navigation';
import { ReceptionBooking } from './ReceptionBooking';
import { type ReceptionPatient, type ReceptionPatientCreated } from '../api/reception-api';
import { bookingToday } from '@/src/features/booking/utils/booking-dates';
import { useReceptionData } from '../ReceptionDataProvider';
import { DateInput } from '@/src/shared/components/DateInput';
import { formatDisplayDate } from '@/src/shared/utils/date-format';






export function ReceptionRegistration({ lookupOnly, createOnly = false, onFormViewChange, onBooked }: { lookupOnly: boolean; createOnly?: boolean; onFormViewChange?: (active: boolean) => void; onBooked?: (patientName: string) => void }) {
  const { api: receptionApi, href, demo } = useReceptionData();
  const router = useRouter();
  const params = useSearchParams(); const patientCode = params.get('patientCode');
  const [keyword, setKeyword] = useState(patientCode ?? ''); const [results, setResults] = useState<ReceptionPatient[] | null>(null);
  const [appliedKeyword, setAppliedKeyword] = useState(patientCode ?? '');
  const [patient, setPatient] = useState<ReceptionPatient | null>(null); const [error, setError] = useState('');
  const [nextPatient, setNextPatient] = useState<ReceptionPatient | null>(null);
  const [busy, setBusy] = useState(false); const [creating, setCreating] = useState(createOnly);
  const [choosingPatient, setChoosingPatient] = useState(true);
  const [bookingBusy, setBookingBusy] = useState(false);
  const bookingVisible = !lookupOnly && Boolean(patient) && !choosingPatient;
  useEffect(() => { onFormViewChange?.(bookingVisible || creating); }, [bookingVisible, creating, onFormViewChange]);
  useEffect(() => () => onFormViewChange?.(false), [onFormViewChange]);
  const [notice, setNotice] = useState('');
  const [resultPage, setResultPage] = useState<{ page: number; last: boolean; totalElements: number } | null>(null);
  const searchController = useRef<AbortController | null>(null);
  const [pageSize, setPageSize] = useState(20);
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
  const searchPage = useCallback(async (page: number, searchKeyword = appliedKeyword, size = pageSize) => {
    if (searching.current) return;
    failedPage.current = page;
    const controller = new AbortController(); searchController.current?.abort(); searchController.current = controller;
    searching.current = true; setBusy(true); setError('');
    try {
      const data = await receptionApi.patientsPage(searchKeyword, page, controller.signal, size);
      if (controller.signal.aborted) return;
      setResults(data.content);
      setResultPage({ page: data.page, last: data.last, totalElements: data.totalElements });
    } catch (e) { if (!controller.signal.aborted) setError(receptionError(e)); }
    finally { if (!controller.signal.aborted) { searching.current = false; setBusy(false); } }
  }, [appliedKeyword, pageSize, receptionApi]);
  const search = useCallback((value: string) => {
    setAppliedKeyword(value);
    if (value.length < 2) return;
    void searchPage(0, value);
  }, [searchPage]);

  return <AdminListPanel title={creating ? "Tạo hồ sơ bệnh nhân" : "Tra cứu bệnh nhân"} headingLevel="h1" actions={bookingVisible ? <button type="button" className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50" disabled={bookingBusy} onClick={choosePatient}>Đổi bệnh nhân</button> : undefined} appointmentListLayout={!bookingVisible && !creating} className={bookingVisible || !creating ? "overflow-visible" : "reception-surface overflow-visible"} icon={<UsersRound className="size-5" />} headerContent={!bookingVisible && !creating ? <div className="min-w-0 basis-full space-y-3">{!creating && <AdminListToolbar compact className="min-w-0 border-0 bg-transparent p-0 sm:px-0">
      <AutoSearchBar id="reception-patient-search" aria-label="Tìm hồ sơ bệnh nhân" placeholder="Tìm tên, mã bệnh nhân, CCCD hoặc số điện thoại" className="min-w-0 flex-1" autoFocus maxLength={255}
        value={keyword} appliedValue={appliedKeyword} onValueChange={resetSearch} onSearch={search}  />
    </AdminListToolbar>}</div> : undefined}>
    <div className={!bookingVisible && !creating ? "flex min-h-0 min-w-0 flex-1 flex-col px-5 pb-4 sm:px-6" : "space-y-4 p-4 sm:p-5"}>
    {!nextPatient && <ToastMessage durationMs={5000} message={notice} onDismiss={() => setNotice('')} />}
    <ReceptionDialog open={Boolean(nextPatient)} title="Đổi bệnh nhân đăng ký khám" flush onClose={() => setNextPatient(null)}>
      {nextPatient && <>
        <div className="min-h-0 space-y-4 overflow-y-auto p-5 sm:p-6">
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
    </ReceptionDialog>
    <div hidden={bookingVisible} className={bookingVisible ? "hidden" : creating ? "space-y-4" : "flex min-h-0 min-w-0 flex-1 flex-col gap-4"}>
      {patient && !creating && !lookupOnly && <aside className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3">
        <div className="min-w-0"><p className="text-sm font-semibold text-slate-600">Đăng ký đang mở tại quầy</p><strong className="break-words text-slate-900">{patient.fullName}</strong><p className="mt-1 break-words text-sm text-slate-600">{patient.patientCode} · Ngày sinh: {formatDisplayDate(patient.dob)}</p></div>
        <button type="button" className="min-h-11 rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100 focus-visible:outline-2 focus-visible:outline-blue-600" onClick={() => setChoosingPatient(false)}>Tiếp tục phiên đăng ký</button>
      </aside>}
    {!creating && <div id="patient-search-panel" role="region" aria-label="Tra cứu bệnh nhân" className="flex min-h-0 min-w-0 flex-1 flex-col">
    {error && <div role="alert" className="text-sm text-rose-700"><p id="reception-search-error">{error}</p><button type="button" className="py-2 font-semibold underline" disabled={busy} onClick={() => void searchPage(failedPage.current)}>Thử lại</button></div>}
    <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden border border-slate-200">
    <AdminTable stickyActions label="Danh sách hồ sơ bệnh nhân" maxHeight="min(55dvh, 36rem)" className="lg:min-h-32 lg:max-h-none!" aria-busy={busy}>
    <table className="w-full min-w-[640px] text-left text-sm font-medium text-slate-800">
      <AdminTableColumns fixedLastColumn widths={[240,150,180,150,96]} /><thead className="text-xs text-slate-600"><tr>{['Bệnh nhân', 'Ngày sinh', 'CCCD', 'Điện thoại', 'Thao tác'].map(label => <th scope="col" key={label} className="whitespace-nowrap px-4 py-3 font-semibold">{label}</th>)}</tr></thead>
      <tbody className="divide-y divide-slate-200">
        {busy && <tr><td colSpan={5} className="p-10 text-center text-slate-600"><span role="status">Đang tải hồ sơ…</span></td></tr>}
        {!busy && !results && !error && <tr><td colSpan={5} className="p-10 text-center text-slate-600">Tìm theo tên, mã bệnh nhân, CCCD hoặc số điện thoại.</td></tr>}
        {!busy && results?.length === 0 && <tr><td colSpan={5} className="p-10 text-center text-slate-600"><span role="status">Không tìm thấy hồ sơ phù hợp.</span></td></tr>}
{!busy && results?.map(item => <AdminDetailRow key={item.id} title={`Chọn hồ sơ ${item.fullName} · ${item.patientCode}`} aria-haspopup={false} disabled={busy}
        onOpen={() => { if (lookupOnly) router.push(href('registration', {patientCode: item.patientCode})); else confirmPatient(item); }}>
        <td className="px-4 py-4"><p className="font-semibold">{item.fullName || '-'}</p><p className="mt-1 text-xs text-slate-500">{item.patientCode || '-'}</p>{demo && <ReceptionEmergencyAction patientId={'patient-' + item.id} />}</td>
        <td className="px-4 py-4">{formatDisplayDate(item.dob) || '-'}</td><td className="px-4 py-4">{item.maskedNationalId || '-'}</td><td className="px-4 py-4">{item.maskedPhone || '-'}</td>
        <td className="px-3 py-4 text-center"><AdminTableAction label="Đăng ký khám" icon={<CalendarPlus />} tone="primary" disabled={busy || bookingBusy} onClick={() => { if (lookupOnly) router.push(href('registration', {patientCode: item.patientCode})); else confirmPatient(item); }} /></td>
      </AdminDetailRow>)}</tbody></table></AdminTable>
    </div>
    {resultPage && <DataTablePagination className="mt-4 rounded-none border-t-0 px-0! py-0!" ariaLabel="Phân trang hồ sơ bệnh nhân" recordLabel="hồ sơ" pageIndex={resultPage.page} pageSize={pageSize} totalRecords={resultPage.totalElements} disabled={busy} onPageChange={page => void searchPage(page)} onPageSizeChange={size => { setPageSize(size); void searchPage(0, appliedKeyword, size); }} />}
    {results?.length === 0 && <button type="button" className="text-sm font-bold text-blue-700" onClick={() => router.push(href('create-patient'))}>Tạo hồ sơ bệnh nhân</button>}
  </div>}
    {creating && <section id="patient-create-panel" aria-label="Tạo hồ sơ bệnh nhân" className="mx-auto w-full max-w-5xl space-y-4">

      <CreateReceptionPatient initialNationalId={/^\d{12}$/.test(keyword.trim()) ? keyword.trim() : ''} onCreated={({ createdAccount, ...item }) => { searchController.current?.abort(); searching.current = false; setBusy(false); setResultPage(null); setResults([item]); setKeyword(item.patientCode); setCreating(false); confirmPatient(item); setNotice(createdAccount?.username && createdAccount.initialPassword
        ? `${demo ? 'Demo · ' : ''}Tạo hồ sơ và tài khoản bệnh nhân thành công.
Tên đăng nhập: ${createdAccount.username}
Mật khẩu: ${createdAccount.initialPassword}`
        : 'Tạo hồ sơ bệnh nhân thành công.'); }} />
    </section>}</div>
    {patient && !lookupOnly && <ReceptionBooking key={patient.id} patient={patient} visible={bookingVisible} onBusyChange={setBookingBusy} onBooked={patientName => {
      setPatient(null);
      choosePatient();
      resetSearch('');
      setCreating(false);
      setBookingBusy(false);
      if (onBooked) onBooked(patientName);
      else setNotice(`Đã đăng ký khám cho bệnh nhân ${patientName} thành công.`);
      router.replace(href('registration'));
    }} />}
  </div></AdminListPanel>;
}

function CreateReceptionPatient({ initialNationalId, onCreated }: { initialNationalId: string; onCreated: (patient: ReceptionPatientCreated) => void }) {
  const { api: receptionApi } = useReceptionData();
  const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  const [invalidField, setInvalidField] = useState<{ name: string; message: string } | null>(null);
  function fieldError(name: string) {
    return invalidField?.name === name ? <p id={`error-${name}`} role="alert" className="mt-1 text-xs text-rose-700">{invalidField.message}</p> : null;
  }
  const [birthDate, setBirthDate] = useState('');
  const submitting = useRef(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const form = event.currentTarget;
    const input = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value]));
    const text = (key: string) => String(input[key] ?? '');
    const phone = text('phone').replace(/[\s.-]/g, '');
    let invalid: {name: string; message: string} | undefined;
    if (!text('fullName')) invalid = {name: 'fullName', message: 'Vui lòng nhập họ và tên.'};
    else if (text('fullName').length > 100) invalid = {name: 'fullName', message: 'Họ và tên không được vượt quá 100 ký tự.'};
    else if (!/^\d{4}-\d{2}-\d{2}$/.test(text('dob')) || formatDisplayDate(text('dob')) === '—') invalid = {name: 'dob', message: 'Vui lòng nhập ngày sinh hợp lệ.'};
    else if (text('dob') >= bookingToday()) invalid = {name: 'dob', message: 'Ngày sinh phải là một ngày trong quá khứ.'};
    else if (!/^\d{12}$/.test(text('nationalId'))) invalid = {name: 'nationalId', message: 'CCCD phải gồm đúng 12 chữ số.'};
    else if (phone && !/^(?:\+84|84|0)(?:3|5|7|8|9)\d{8}$/.test(phone)) invalid = {name: 'phone', message: 'Số điện thoại không đúng định dạng.'};
    else if (!['MALE', 'FEMALE', 'OTHER'].includes(text('gender'))) invalid = {name: 'gender', message: 'Vui lòng chọn giới tính.'};
    else if (text('address').length > 300) invalid = {name: 'address', message: 'Địa chỉ không được vượt quá 300 ký tự.'};
    else if (text('insuranceNo').length > 20) invalid = {name: 'insuranceNo', message: 'Số thẻ bảo hiểm không được vượt quá 20 ký tự.'};
    if (invalid) {
      setInvalidField(invalid);
      document.getElementById('reception-patient-' + invalid.name)?.focus();
      return;
    }
    setInvalidField(null);
    submitting.current = true; setBusy(true); setError('');
    try {
      const payload = Object.fromEntries(Object.entries({ ...input, phone }).map(([key, value]) => [key, value || null]));
      const created = await receptionApi.createPatient(payload);
      onCreated(created);
    } catch (e) { setError(receptionError(e)); }
    finally { submitting.current = false; setBusy(false); }
  }
  const fieldClass = 'mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm disabled:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600';
  return <form noValidate onSubmit={submit} onChange={() => setInvalidField(null)} className="border-t border-slate-200 pt-3">
    <fieldset data-record-form disabled={busy} className="min-w-0">
      <legend className="sr-only">Thông tin hồ sơ bệnh nhân mới</legend>
      <div className="grid grid-cols-2 gap-8"><section className="space-y-3"><h3 className="text-base font-bold">Thông tin định danh</h3>
            <div className="min-w-0">
              <label htmlFor="reception-patient-fullName" className="text-sm font-semibold">Họ và tên <span aria-hidden="true" className="text-rose-600">*</span></label>
              <input id="reception-patient-fullName" name="fullName" type="text" required maxLength={100} className={fieldClass} />
              {fieldError('fullName')}
            </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="min-w-0">
              <label htmlFor="reception-patient-dob" className="text-sm font-semibold">Ngày sinh <span aria-hidden="true" className="text-rose-600">*</span></label>
              <DateInput purpose="birth-date" id="reception-patient-dob" name="dob" value={birthDate} onChange={setBirthDate} max={bookingToday()} className={`${fieldClass} pr-11`} submitIso />
              {fieldError('dob')}
            </div>
            <div role="group" aria-labelledby="reception-patient-gender-label" className="min-w-0">
              <p id="reception-patient-gender-label" className="text-sm font-semibold">Giới tính <span aria-hidden="true" className="text-rose-600">*</span></p>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {([['MALE', 'Nam'], ['FEMALE', 'Nữ'], ['OTHER', 'Khác']] as const).map(([value, label]) => (
                  <RadioButton key={value} label={label} name="gender" value={value} defaultChecked={value === 'MALE'} disabled={busy} required className="min-h-10 [&>input]:opacity-0 [&>span]:px-3" />
                ))}
              </div>
            </div>
            {fieldError('gender')}
          </div>
            <div className="min-w-0">
              <label htmlFor="reception-patient-nationalId" className="text-sm font-semibold">Số CCCD <span aria-hidden="true" className="text-rose-600">*</span></label>
              <input id="reception-patient-nationalId" name="nationalId" type="text" inputMode="numeric" defaultValue={initialNationalId} required maxLength={12} className={fieldClass} />
              {fieldError('nationalId')}
            </div>
        </section><section className="space-y-3 border-l border-slate-200 pl-8"><h3 className="text-base font-bold">Thông tin liên hệ</h3>
          <div className="grid gap-3">
            {([['phone', 'Số điện thoại', 'tel', 255], ['insuranceNo', 'Số thẻ BHYT', 'text', 20]] as const).map(([name, label, type, maxLength]) => <div key={name} className="min-w-0">
              <label htmlFor={`reception-patient-${name}`} className="text-sm font-semibold">{label}</label>
              <input id={`reception-patient-${name}`} name={name} type={type} maxLength={maxLength} className={fieldClass} />
              {fieldError(name)}
            </div>)}
          </div>
          <div className="min-w-0">
            <label htmlFor="reception-patient-address" className="text-sm font-semibold">Địa chỉ</label>
            <input id="reception-patient-address" name="address" type="text" maxLength={300} className={fieldClass} />
              {fieldError('address')}
          </div>
        </section></div>
      {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3">
        <p className="text-sm text-slate-600">Đối chiếu giấy tờ bệnh nhân trước khi lưu hồ sơ.</p>
        <button type="submit" className={`${receptionButton} min-h-10 w-full py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:w-auto`}>{busy ? 'Đang tạo…' : 'Tạo hồ sơ'}</button>
      </div>
    </fieldset>
  </form>;
}
