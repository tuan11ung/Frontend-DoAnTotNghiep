'use client';
import { ToastMessage } from '@/src/shared/components/ToastMessage';
import { TopConfirmDialog } from '@/src/shared/components/TopConfirmDialog';
import { AdminListPanel } from '@/src/shared/components/admin-table/AdminListPanel';
import { useRef } from 'react';
import { CalendarDays, LoaderCircle, Save, Send } from 'lucide-react';
import { DoctorAssignmentPopover } from './components/DoctorAssignmentPopover';
import { ScheduleError } from './components/ScheduleError';
import { ScheduleGrid } from './components/ScheduleGrid';
import { ScheduleRulesInfo } from './components/ScheduleRulesInfo';
import { ScheduleToolbar } from './components/ScheduleToolbar';
import { getScheduleStatus } from './components/schedule-status';
import { cellKey, displayedCell, scheduleDateLabel } from './schedule-utils';
import { useWorkSchedule } from './hooks/use-work-schedule';

const gridFrameHeight = 'h-[clamp(16rem,54dvh,38rem)]';
const footerButtonBase = 'inline-flex h-11 items-center justify-center gap-2 px-3.5 mc-button-text disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-blue-600';
const secondaryButton = `${footerButtonBase} rounded-lg border border-slate-200 font-semibold text-slate-700 hover:enabled:bg-slate-50`;
const primaryButton = `${footerButtonBase} rounded-lg bg-medblue-600 font-bold text-white hover:enabled:bg-medblue-700 focus-visible:outline-offset-2`;

export function WorkSchedulePage({ enabled = true }: { enabled?: boolean }) {
  const state = useWorkSchedule(enabled);
  // Kept outside the grid, which remounts on every week change and during loading.
  const scrollLeft = useRef(0);
  const { week, edits, dirtyCount, loading, busy, selected, selectedCell, selectedRoom, today } = state;

  const hasDraft = dirtyCount > 0 || Boolean(week?.days.some((day) => day.date >= today && day.cells.some((cell) => cell.status === 'DRAFT' && !cell.locked)));
  const canAssign = Boolean(selected && selectedCell && selectedRoom && selected.date >= today && !selectedCell.locked && !busy && !loading && !state.needsReload);
  const selectedStatus = selected && getScheduleStatus(selectedCell, Boolean(edits[cellKey(selected.roomId, selected.date, selected.session)]));
  const disabledAction = !enabled || busy || loading || state.needsReload;

  return (
    <section aria-label="Phân công lịch làm việc" aria-busy={busy || loading} className="flex min-h-0 min-w-0 flex-1 flex-col gap-5">
      <AdminListPanel appointmentListLayout className="flex-none" headingLevel="h1" title="Phân công lịch làm việc"
        description="Xếp bác sĩ vào từng ca theo phòng. Ca chỉ mở đặt khám sau khi công bố."
        icon={<CalendarDays aria-hidden="true" className="size-5" />}
        titleAction={<ScheduleRulesInfo />}
        headerContent={
          <div className="w-full min-w-0 basis-full">
            <ScheduleToolbar disabled={busy || loading} onSpecialty={state.changeSpecialty} onWeek={state.changeWeek} today={today}
              specialties={state.specialties} specialtyId={state.specialtyId} weekStart={state.weekStart} />
          </div>
        }>
        {state.error && (
          <ScheduleError message={state.error} needsReload={state.needsReload} showReload={state.needsReload || !week}
            disabled={busy || loading} onReload={state.reload} />
        )}

        <div className={`relative mx-5 mb-3 ${gridFrameHeight} min-w-0 overflow-hidden border border-slate-200 sm:mx-6`} aria-busy={loading}>
          {week ? (
            <div className="h-full">
              {!week.rooms.length ? (
                <p className="p-10 text-center text-sm text-slate-600">Chưa có phòng thuộc chuyên khoa này. Hãy cấu hình chuyên khoa cho phòng trước khi phân công.</p>
              ) : !week.days.length ? (
                <p className="p-10 text-center text-sm text-slate-600">Bệnh viện chưa có ngày làm việc trong tuần này.</p>
              ) : (
                <ScheduleGrid key={`${week.specialtyId}:${week.weekStart}`} disabled={busy || state.needsReload} edits={edits}
                  onSelectCell={state.openCell} selectedCell={selected} today={today} week={week}
                  getScrollLeft={() => scrollLeft.current} onScrollLeftChange={(value) => { scrollLeft.current = value; }} />
              )}
            </div>
          ) : !state.error && !loading && <p className="p-10 text-center mc-body text-slate-600">Chưa có chuyên khoa đang hoạt động tại bệnh viện. Hãy bật chuyên khoa trước khi phân công.</p>}
          {loading && (
            <div role="status" className="absolute inset-0 z-30 flex items-center justify-center bg-white/60">
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 mc-caption text-slate-600 shadow-sm">
                <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />Đang tải lịch phân công…
              </span>
            </div>
          )}
        </div>

        <footer className="sticky bottom-0 z-20 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50 px-5 py-4 sm:px-6">
          <div className="min-w-0 mc-body">
            <p aria-live="polite" className={`font-semibold ${dirtyCount ? 'text-amber-800' : 'text-slate-800'}`}>
              {dirtyCount ? `${dirtyCount} thay đổi chưa lưu` : 'Không có thay đổi chưa lưu'}
            </p>
          </div>
          <div className="ml-auto flex flex-wrap justify-end gap-2">
            <button className={secondaryButton} disabled={disabledAction || !dirtyCount} onClick={() => void state.save('save-draft')} type="button">
              <Save aria-hidden="true" className="size-4" />Lưu nháp
            </button>
            <button className={primaryButton} disabled={disabledAction || !hasDraft} onClick={state.requestPublish} type="button">
              <Send aria-hidden="true" className="size-4" />{busy ? 'Đang xử lý…' : 'Công bố'}
            </button>
          </div>
        </footer>
      </AdminListPanel>

      <ToastMessage message={state.notice} tone={state.noticeTone} onDismiss={state.dismissNotice} />
      <TopConfirmDialog open={state.discardPending} onCancel={state.cancelDiscard} onConfirm={state.confirmDiscard}
        title="Bỏ thay đổi nháp?" confirmText="Bỏ thay đổi"
        description="Bạn có thay đổi nháp chưa lưu. Bỏ các thay đổi này để tiếp tục?" />
      <TopConfirmDialog open={state.publishPending} busy={busy} onCancel={state.cancelPublish}
        onConfirm={() => void state.save('publish')}
        title="Công bố lịch?" confirmText="Công bố"
        description="Công bố các ca nháp hợp lệ của tuần và chuyên khoa đang xem. Ca sẽ mở cho đặt khám ngay sau khi công bố." />
      {canAssign && selected && selectedCell && selectedRoom && (
        <DoctorAssignmentPopover error={state.optionsError} key={`${selected.roomId}-${selected.date}-${selected.session}`}
          loading={state.optionsLoading} onClose={state.closePopover} onRetry={state.retryOptions}
          onSelect={(id) => void state.assignDoctor(id)} options={state.doctorOptions} selectedDoctorId={selectedCell.staffId}
          published={selectedCell.status === 'ACTIVE'}
          status={selectedStatus?.label} roomName={selectedRoom.name} rooms={week?.rooms ?? []}
          doctorName={selectedCell.doctorName}
          dateAndShift={`${scheduleDateLabel(selected.date)} · ${selected.session === 'MORNING' ? 'Ca sáng' : 'Ca chiều'}`}
          trigger={selected.trigger} />
      )}
    </section>
  );
}

export { WorkSchedulePage as WorkScheduleScreen };
