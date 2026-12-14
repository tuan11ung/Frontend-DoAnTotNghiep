'use client';
import { PatientProfileDropdown } from '@/src/shared/components/PatientProfileDropdown';

import { publicContentWidth } from '@/src/shared/components/layout/public-content-width';
import React, { useState, useMemo, useRef } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  CalendarClock,
  AlertCircle,
  PlusCircle,
  X,
} from 'lucide-react';
import { usePatientAppointments } from './hooks/usePatientAppointments';
import { relationshipLabels } from '@/src/features/booking/models/booking-patient';
import { AppointmentCard } from './components/AppointmentCard';
import { ToastMessage } from '@/src/shared/components/ToastMessage';
import { AutoSearchBar } from '@/src/shared/components/AutoSearchBar';
import { DateInput, dateInputIso } from '@/src/shared/components/DateInput';
import { AdminAdvancedFilters } from '@/src/shared/components/admin-table/AdminAdvancedFilters';
import { AdminListFilter } from '@/src/shared/components/admin-table/AdminListFilter';
import { DataTablePagination } from '@/src/shared/components/pagination/DataTablePagination';
import { paginationModel } from '@/src/shared/components/pagination/pagination-model';
import { AppointmentFilterTabs } from './components/AppointmentFilterTabs';
import { CancelAppointmentDialog } from './workflow/CancelAppointmentDialog';
import { AppointmentQrDialog } from './workflow/AppointmentQrDialog';
import { AppointmentQueueDialog } from './workflow/AppointmentQueueDialog';
import { findAppointmentQueue, vietnamDate } from '@/src/features/appointment-tracking/utils/appointment-tracking';
import { PatientAppointment, AppointmentFilterTab } from './models/types/appointment.types';
import { matchesAppointmentFilters, matchesAppointmentTab } from './utils/appointment-filter';

const sessionOptions = [
  { value: 'ALL', label: 'Cả ngày' },
  { value: 'morning', label: 'Buổi sáng' },
  { value: 'afternoon', label: 'Buổi chiều' },
];

const PAGE_SIZE_OPTIONS = [5, 10, 20];

const DATE_INPUT_CLASS = 'min-h-11 w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-3 pr-11 text-sm tabular-nums placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-primary';

const BOOK_BUTTON_CLASS = 'inline-flex items-center justify-center gap-2 rounded-lg bg-navy px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy';

/** Tiêu đề và mô tả khi tab không có lịch khám nào. */
function emptyStateText(tab: AppointmentFilterTab, searching: boolean): { title: string; description: string } {
  if (searching) {
    return { title: 'Không tìm thấy lịch khám phù hợp', description: 'Thử thay đổi từ khóa, khoảng ngày khám hoặc hồ sơ đang chọn.' };
  }
  if (tab === 'ALL') {
    return { title: 'Chưa có lịch khám nào', description: 'Các lịch khám của hồ sơ đang chọn sẽ xuất hiện tại đây.' };
  }
  if (tab === 'UPCOMING') {
    return { title: 'Không có lịch khám sắp tới nào', description: 'Bạn hiện chưa có cuộc hẹn khám bệnh nào sắp diễn ra cho hồ sơ đang chọn.' };
  }
  if (tab === 'ONGOING') {
    return { title: 'Chưa có lịch khám đang diễn ra', description: 'Sau khi lễ tân check-in, lịch hẹn sẽ xuất hiện tại đây để theo dõi phòng và số thứ tự.' };
  }
  if (tab === 'ABSENT') {
    return { title: 'Không có lịch khám vắng mặt', description: 'Lịch hẹn bạn không đến khám sẽ được lưu tại đây.' };
  }
  if (tab === 'CANCELLED') {
    return { title: 'Không có lịch khám đã hủy', description: 'Các thông tin lịch hẹn đã qua hoặc hủy sẽ được lưu giữ tại đây.' };
  }
  return { title: 'Chưa có lịch sử khám bệnh', description: 'Các thông tin lịch hẹn đã qua hoặc hủy sẽ được lưu giữ tại đây.' };
}

export function PatientAppointmentsPage() {
  const searchParams = useSearchParams();
  const initialTarget = searchParams.get('target') || 'ALL';

  const { auth, appointments, profiles, loading, storageError, queueError, rooms, cancelAppointment, refresh } = usePatientAppointments();

  // Filters state
  const [currentTab, setCurrentTab] = useState<AppointmentFilterTab>(searchParams.get('tab') === 'ongoing' ? 'ONGOING' : 'UPCOMING');
  const [selectedProfile, setSelectedProfile] = useState<string>(initialTarget);
  const [keywordInput, setKeywordInput] = useState('');
  const [keyword, setKeyword] = useState('');
  const [fromText, setFromText] = useState('');
  const [toText, setToText] = useState('');
  const [hospitalFilter, setHospitalFilter] = useState('ALL');
  const [doctorFilter, setDoctorFilter] = useState('ALL');
  const [sessionFilter, setSessionFilter] = useState('ALL');
  const [specialtyFilter, setSpecialtyFilter] = useState('ALL');
  // Ngày nhập dở hoặc khoảng ngày ngược thì chưa lọc theo ngày.
  let fromIso = dateInputIso(fromText);
  let toIso = dateInputIso(toText);
  let dateError = '';
  if (fromIso !== '' && toIso !== '' && fromIso > toIso) {
    dateError = 'Ngày bắt đầu phải trước hoặc trùng ngày kết thúc.';
    fromIso = '';
    toIso = '';
  }
  let dateRangeLabel = '';
  if (fromIso !== '' && toIso !== '') {
    dateRangeLabel = `${fromText} – ${toText}`;
  } else if (fromIso !== '') {
    dateRangeLabel = `Từ ${fromText}`;
  } else if (toIso !== '') {
    dateRangeLabel = `Đến ${toText}`;
  }
  const profileChoices = [
    {id:'ALL',name:'Toàn bộ gia đình',relationship:'Tất cả hồ sơ'},
    {id:'SELF',name:profiles.find(profile=>profile.relationship==='SELF')?.fullName || 'Bản thân',relationship:'Bản thân'},
    ...profiles.filter(profile=>profile.relationship!=='SELF').map(profile=>({
      id:String(profile.id), name:profile.fullName, relationship:relationshipLabels[profile.relationship] ?? 'Người thân',
    })),
  ];
  const hasDateText = fromText !== '' || toText !== '';
  const advancedCount = Number(hasDateText) + Number(hospitalFilter !== 'ALL') + Number(doctorFilter !== 'ALL') + Number(sessionFilter !== 'ALL') + Number(specialtyFilter !== 'ALL');
  const hasExtraFilter = keywordInput !== '' || selectedProfile !== 'ALL' || advancedCount > 0;

  function clearDateRange() {
    setFromText('');
    setToText('');
  }

  function resetAdvancedFilters() {
    clearDateRange();
    setHospitalFilter('ALL');
    setDoctorFilter('ALL');
    setSessionFilter('ALL');
    setSpecialtyFilter('ALL');
  }

  function clearFilters() {
    resetAdvancedFilters();
    setKeywordInput('');
    setKeyword('');
    setSelectedProfile('ALL');
  }

  // Workflow Dialogs
  const [qrAppointmentId, setQrAppointmentId] = useState<string | null>(null);
  const [queueAppointmentId, setQueueAppointmentId] = useState<string | null>(null);
  const qrAppointment = appointments.find((appointment) => appointment.id === qrAppointmentId) || null;
  const queueAppointment = appointments.find((appointment) => appointment.id === queueAppointmentId) || null;
  const [cancelTarget, setCancelTarget] = useState<PatientAppointment | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const handleConfirmCancel = async (id: string, reason: string) => {
    const res = await cancelAppointment(id, reason);
    if (res.success) {
      setToastMessage('Đã hủy lịch khám thành công.');
      requestAnimationFrame(() => headingRef.current?.focus({ preventScroll: true }));
      return;
    }
    return res.error || 'Chưa thể hủy lịch khám. Vui lòng thử lại.';
  };

  const today = vietnamDate();

  // Danh sách chuyên khoa lấy từ các lịch khám đang có.
  const specialtyOptions = useMemo(() => {
    const names = new Map<string, string>();
    for (const apt of appointments) {
      if (apt.specialtyId && apt.specialtyName) {
        names.set(apt.specialtyId, apt.specialtyName);
      }
    }
    const options = [{ value: 'ALL', label: 'Tất cả chuyên khoa' }];
    names.forEach((label, value) => options.push({ value, label }));
    return options;
  }, [appointments]);

  // Danh sách lựa chọn của bộ lọc nâng cao lấy từ các lịch khám đang có.
  const hospitalOptions = useMemo(() => {
    const names = new Map<string, string>();
    for (const apt of appointments) {
      if (apt.hospitalName) {
        names.set(apt.hospitalId, apt.hospitalName);
      }
    }
    const options = [{ value: 'ALL', label: 'Tất cả bệnh viện' }];
    names.forEach((label, value) => options.push({ value, label }));
    return options;
  }, [appointments]);

  const doctorOptions = useMemo(() => {
    const names = new Set<string>();
    for (const apt of appointments) {
      const name = apt.doctorName ? apt.doctorName.trim() : '';
      if (name !== '' && name !== 'Chưa phân bác sĩ') {
        names.add(name);
      }
    }
    const options = [{ value: 'ALL', label: 'Tất cả bác sĩ' }];
    names.forEach((name) => options.push({ value: name, label: name }));
    return options;
  }, [appointments]);

  // Lịch thỏa hồ sơ, từ khóa và ngày; tab chỉ chia nhỏ tiếp danh sách này.
  const filteredByControls = useMemo(() => {
    const filters = { profileId: selectedProfile, keyword, fromIso, toIso, hospitalId: hospitalFilter, doctorName: doctorFilter, session: sessionFilter, specialtyId: specialtyFilter };
    return appointments.filter((apt) => matchesAppointmentFilters(apt, filters));
  }, [appointments, selectedProfile, keyword, fromIso, toIso, hospitalFilter, doctorFilter, sessionFilter, specialtyFilter]);

  const filteredAppointments = useMemo(
    () => filteredByControls.filter((apt) => matchesAppointmentTab(apt, currentTab, today)),
    [filteredByControls, currentTab, today],
  );

  // Số đếm từng tab dùng cùng quy tắc với danh sách đang hiển thị.
  const tabCounts = useMemo(() => ({
    all: filteredByControls.length,
    upcoming: filteredByControls.filter((a) => matchesAppointmentTab(a, 'UPCOMING', today)).length,
    ongoing: filteredByControls.filter((a) => matchesAppointmentTab(a, 'ONGOING', today)).length,
    history: filteredByControls.filter((a) => matchesAppointmentTab(a, 'HISTORY', today)).length,
    absent: filteredByControls.filter((a) => matchesAppointmentTab(a, 'ABSENT', today)).length,
    cancelled: filteredByControls.filter((a) => matchesAppointmentTab(a, 'CANCELLED', today)).length,
  }), [filteredByControls, today]);

  // Phân trang phía trình duyệt; đổi tab, bộ lọc hoặc số dòng thì về trang đầu.
  const [pageSize, setPageSize] = useState(10);
  const pageKey = JSON.stringify([currentTab, selectedProfile, keyword, fromIso, toIso, hospitalFilter, doctorFilter, sessionFilter, specialtyFilter, pageSize]);
  const [page, setPage] = useState({ key: pageKey, index: 0 });
  if (page.key !== pageKey) {
    setPage({ key: pageKey, index: 0 });
  }
  const pageIndex = paginationModel(filteredAppointments.length, page.index, pageSize).pageIndex;
  const pageAppointments = filteredAppointments.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize);
  const listRef = useRef<HTMLDivElement>(null);

  function changePage(index: number) {
    setPage({ key: pageKey, index });
    listRef.current?.scrollIntoView({ block: 'start' });
  }

  if (auth.isReady && !auth.isAuthenticated) return <div className="mx-auto max-w-5xl p-8 text-center"><h1 className="text-xl font-bold">Lịch khám của tôi</h1><p className="my-4">Vui lòng đăng nhập để xem lịch khám.</p><Link href="/patient/login" className="font-bold text-primary">Đăng nhập</Link></div>;

  const searching = hasExtraFilter;
  const emptyState = emptyStateText(currentTab, searching);

  return (
    <div className="min-h-screen bg-slate-50 pb-16">

      <div className={`${publicContentWidth} pt-6 sm:pt-8`}>
        {/* Banner Top */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Lịch khám của tôi
            </h1>
            <div aria-hidden="true" className="mt-2 h-1 w-28 rounded-full bg-danger" />
          </div>

          <Link href="/booking" className={BOOK_BUTTON_CLASS}>
            <PlusCircle className="size-4" aria-hidden="true" />
            <span>Đặt lịch khám mới</span>
          </Link>
        </div>

        <section aria-label="Quản lý lịch khám" className="space-y-4 rounded-lg border border-slate-300 bg-white p-4 shadow-sm sm:p-6">
          <div className="border-b border-slate-200">
            <AppointmentFilterTabs
              currentTab={currentTab}
              onTabChange={setCurrentTab}
              counts={tabCounts}
            />
          </div>

          <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
            <AutoSearchBar
              className="min-w-0 flex-1"
              aria-label="Tìm lịch khám"
              placeholder="Tìm theo tên bệnh viện, bác sĩ hoặc người khám..."
              value={keywordInput}
              appliedValue={keyword}
              onValueChange={setKeywordInput}
              onSearch={setKeyword}
            />
            <div className="w-full lg:w-72">
              <PatientProfileDropdown label="Hồ sơ khám"
                options={profileChoices} currentTarget={profileChoices.find(profile=>profile.id===selectedProfile)}
                onSelectTarget={profile => setSelectedProfile(profile.id)} />
            </div>
            <AdminAdvancedFilters activeCount={advancedCount} onReset={resetAdvancedFilters}>
              <fieldset className="min-w-0">
                <legend className="mb-1 mc-form-label font-semibold">Khoảng ngày khám</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="min-w-0">
                    <label htmlFor="appointment-date-from" className="mb-1 block text-xs text-slate-600">Từ ngày</label>
                    <DateInput id="appointment-date-from" value={fromText} onChange={setFromText} required={false} pickerBelowField
                      invalid={dateError !== ''} describedBy={dateError !== '' ? 'appointment-date-error' : undefined} className={DATE_INPUT_CLASS} />
                  </div>
                  <div className="min-w-0">
                    <label htmlFor="appointment-date-to" className="mb-1 block text-xs text-slate-600">Đến ngày</label>
                    <DateInput id="appointment-date-to" value={toText} onChange={setToText} required={false} pickerBelowField
                      invalid={dateError !== ''} describedBy={dateError !== '' ? 'appointment-date-error' : undefined} className={DATE_INPUT_CLASS} />
                  </div>
                </div>
                {dateError !== '' && <p id="appointment-date-error" role="alert" className="mt-1.5 text-xs text-rose-700">{dateError}</p>}
              </fieldset>
              <AdminListFilter stackedLabel floatingResults allValue="ALL" label="Bệnh viện" value={hospitalFilter}
                options={hospitalOptions} onChange={setHospitalFilter} />
              <AdminListFilter stackedLabel floatingResults allValue="ALL" label="Bác sĩ" value={doctorFilter}
                options={doctorOptions} onChange={setDoctorFilter} />
              <AdminListFilter stackedLabel floatingResults allValue="ALL" label="Buổi khám" value={sessionFilter}
                options={sessionOptions} onChange={setSessionFilter} />
              <AdminListFilter stackedLabel floatingResults allValue="ALL" label="Chuyên khoa" value={specialtyFilter}
                options={specialtyOptions} onChange={setSpecialtyFilter} />
            </AdminAdvancedFilters>
          </div>

          {dateRangeLabel !== '' && <p className="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
              Ngày khám:
              <span className="inline-flex items-center gap-1 rounded-lg border border-tint-border bg-tint py-1 pl-2.5 pr-1 font-semibold tabular-nums text-primary">
                {dateRangeLabel}
                <button type="button" aria-label="Bỏ lọc ngày khám" onClick={clearDateRange} className="grid size-6 place-items-center rounded-md hover:bg-white focus-visible:outline-2 focus-visible:outline-primary"><X aria-hidden="true" className="size-3.5" /></button>
              </span>
            </p>}

          {(storageError || queueError) && <p role="alert" className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900"><AlertCircle className="size-4 shrink-0" />{storageError || 'Chưa tải được hàng chờ. Vui lòng thử lại.'}</p>}
          {currentTab === 'UPCOMING' && tabCounts.ongoing > 0 && <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-tint-border bg-tint px-4 py-3">
              <p className="flex items-center gap-2.5 text-sm text-ink">
                <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-emerald-600" />
                <span><strong className="font-bold text-navy tabular-nums">{tabCounts.ongoing}</strong> lịch đã check-in đang diễn ra</span>
              </p>
              <button type="button" onClick={() => setCurrentTab('ONGOING')}
                className="inline-flex min-h-10 items-center rounded-lg border border-primary bg-white px-3.5 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                Xem số thứ tự và phòng khám
              </button>
            </div>}

          {/* Danh sách lịch khám */}
          {loading ? (
            <div className="py-24 text-center text-slate-400 text-sm">Đang tải danh sách lịch khám...</div>
          ) : storageError && appointments.length === 0 ? (
            <section className="rounded-lg border border-rose-200 bg-white p-8 text-center"><h2 className="text-lg font-bold">Chưa tải được lịch khám</h2><p className="my-3 text-sm text-slate-600">Vui lòng thử lại để kiểm tra các lịch đã đặt.</p><button className="rounded-lg bg-navy px-4 py-2.5 text-sm font-bold text-white" type="button" onClick={refresh}>Thử lại</button></section>
          ) : filteredAppointments.length === 0 ? (
            <div className="p-6 text-center sm:p-12">
              <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-tint text-primary">
                <CalendarClock className="size-8" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-bold text-ink">{emptyState.title}</h3>
              <p className="mx-auto mb-6 mt-1 max-w-md text-sm text-ink-muted">{emptyState.description}</p>
              {searching && <button type="button" onClick={clearFilters} className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Xóa bộ lọc</button>}
              {!searching && <Link href="/booking" className={BOOK_BUTTON_CLASS}>
                <CalendarClock className="size-4" aria-hidden="true" />
                <span>Đăng ký đặt lịch khám ngay</span>
              </Link>}
            </div>
          ) : (
            <div>
              <div ref={listRef} className="scroll-mt-24 divide-y divide-slate-200">
              {pageAppointments.map((apt) => (
                <AppointmentCard
                  key={apt.id}
                  appointment={apt}
                  onOpenQr={(a) => setQrAppointmentId(a.id)}
                  onOpenCancel={(a) => setCancelTarget(a)}
                  onOpenQueue={(a) => setQueueAppointmentId(a.id)}
                  queueError={queueError}
                  queueRoom={rooms.find(room => room.key === JSON.stringify([apt.hospitalId, apt.departmentName, apt.roomName, apt.workDate]))}
                />
              ))}
              </div>
              <DataTablePagination pageIndex={pageIndex} pageSize={pageSize} totalRecords={filteredAppointments.length}
                pageSizeOptions={PAGE_SIZE_OPTIONS} onPageChange={changePage} onPageSizeChange={setPageSize}
                recordLabel="lịch khám" ariaLabel="Phân trang lịch khám" hideSinglePageNavigation className="mt-4 px-0! pb-0!" />
            </div>
          )}
        </section>
      </div>

      {/* Toast Notification */}
      <ToastMessage message={toastMessage} onDismiss={() => setToastMessage(null)} />

      {/* Workflows */}
      <AppointmentQrDialog
        queueRoom={qrAppointment ? findAppointmentQueue(rooms, qrAppointment) : undefined}
        queueError={queueError}
        isOpen={Boolean(qrAppointment)}
        appointment={qrAppointment}
        onClose={() => setQrAppointmentId(null)}
      />

      <AppointmentQueueDialog appointment={queueAppointment} onClose={() => setQueueAppointmentId(null)} />

      <CancelAppointmentDialog
        key={cancelTarget?.id || 'closed'}
        isOpen={Boolean(cancelTarget)}
        appointment={cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirmCancel={handleConfirmCancel}
      />
    </div>
  );
}
