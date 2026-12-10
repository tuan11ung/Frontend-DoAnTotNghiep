'use client';

import { businessNow } from '@/src/shared/lib/business-time';
import { FormSelect } from '@/src/shared/components/FormSelect';
import { PATIENT_MODAL_BODY, PATIENT_MODAL_FOOTER, PATIENT_MODAL_FORM, PATIENT_MODAL_GRID, PatientModal } from '@/src/shared/components/PatientModal';
import { useRef, useState, type FormEvent } from 'react';
import { HeartPulse, LockKeyhole, Plus, ShieldCheck, ShieldAlert } from 'lucide-react';
import { BODY_SMALL, BUTTON_DANGER, CAPTION } from '@/src/shared/styles/public-typography';
import { canEditHealth, type Allergy, type Condition, type ProfileData } from '../profile.types';
import type { ProfileActions } from '../use-profile';
import { PanelHeader } from '@/src/shared/components/PanelHeader';
import { RowActionMenu } from '@/src/shared/components/RowActionMenu';
import { Feedback, Field, addTextButtonClass, inputClass, primaryClass, secondaryClass, selectClass } from './ProfileFields';

type HealthKind = 'allergies' | 'conditions';
type Editor = { kind: 'allergies'; entry?: Allergy } | { kind: 'conditions'; entry?: Condition };
const allergyLabels = { DRUG: 'Thuốc', FOOD: 'Thực phẩm', OTHER: 'Khác' } satisfies Record<Allergy['type'], string>;

/** Hai thẻ riêng xếp dọc ở cột phải: Tiền sử dị ứng và Tiền sử mãn tính. */
export function HealthInfo({ data, actions }: { data: ProfileData; actions: ProfileActions }) {
  const [editor, setEditor] = useState<Editor | null>(null);
  const [deleting, setDeleting] = useState<{ kind: 'allergies' | 'conditions'; entry: Allergy | Condition } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const editorTrigger = useRef<HTMLButtonElement>(null);
  function open(value: Editor, trigger: HTMLButtonElement) {
    editorTrigger.current = trigger;
    setEditor(value);
    setDeleting(null);
    setError('');
    setSuccess('');
  }
  function closeEditor() {
    setEditor(null);
    setError('');
    requestAnimationFrame(() => editorTrigger.current?.focus({ preventScroll: true }));
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor || busy) return;
    const form = new FormData(event.currentTarget);
    const name = String(form.get('healthName') ?? '').trim();
    const note = String(form.get('healthNote') ?? '').trim();
    if (note.length > 200) { setError('Ghi chú không được vượt quá 200 ký tự.'); return; }
    if (!name || name.length > 255) { setError('Vui lòng nhập tên hợp lệ, tối đa 255 ký tự.'); return; }
    const yearText = String(form.get('diagnosedYear') ?? '');
    const year = yearText ? Number(yearText) : null;
    if (editor.kind === 'conditions' && year !== null && (!Number.isInteger(year) || year < 1900 || year > businessNow().getFullYear())) { setError('Năm phát hiện phải từ 1900 đến năm hiện tại.'); return; }
    setBusy(true); setError(''); setSuccess('');
    try {
      if (editor.kind === 'allergies') await actions.saveAllergy({ id: editor.entry?.id, name, type: String(form.get('allergyType')) as Allergy['type'], reaction: String(form.get('reaction') ?? '').trim() || null, note: note || null });
      else await actions.saveCondition({ id: editor.entry?.id, name, diagnosedYear: year, recovered: form.get('recovered') === 'on', note: note || null });
      closeEditor();
      setSuccess('Đã lưu khai báo sức khỏe.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Không thể lưu khai báo.'); }
    finally { setBusy(false); }
  }
  async function remove() {
    if (!deleting || busy) return;
    setBusy(true); setError(''); setSuccess('');
    try { await actions.deleteHealth(deleting.kind, deleting.entry.id); setDeleting(null); setSuccess('Đã xóa khai báo sức khỏe.'); }
    catch (e) { setError(e instanceof Error ? e.message : 'Không thể xóa khai báo.'); }
    finally { setBusy(false); }
  }
  function openEntry(entry: Allergy | Condition, kind: HealthKind, trigger: HTMLButtonElement) {
    if (kind === 'allergies') {
      open({ kind, entry: entry as Allergy }, trigger);
    } else {
      open({ kind, entry: entry as Condition }, trigger);
    }
  }
  function confirmDelete(entry: Allergy | Condition, kind: HealthKind) {
    setDeleting({ kind, entry });
    setEditor(null);
    setError('');
    setSuccess('');
  }
  function closeDeleting() {
    if (busy) return;
    setDeleting(null);
    setError('');
  }
  function renderEntry(entry: Allergy | Condition, kind: HealthKind) {
    const editable = canEditHealth(entry);
    let sourceBadge = <span className={`inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 ${CAPTION}`}>Tự khai báo</span>;
    // Menu "...": bấm vào sổ ra Sửa / Xóa.
    let actionsElement = <RowActionMenu ariaLabel={`Thao tác với ${entry.name}`} disabled={busy} actions={[
      { label: 'Sửa', onSelect: trigger => openEntry(entry, kind, trigger) },
      { label: 'Xóa', danger: true, onSelect: () => confirmDelete(entry, kind) },
    ]} />;
    // Khai báo do cơ sở y tế ghi nhận: chỉ xem, không có nút sửa/xóa.
    if (!editable) {
      const sourceText = entry.verified ? 'Đã được xác minh' : 'Ghi nhận bởi bác sĩ';
      sourceBadge = <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs leading-4 font-semibold text-emerald-700"><ShieldCheck aria-hidden="true" className="size-3.5" />{sourceText}</span>;
      actionsElement = <LockKeyhole aria-label="Cơ sở y tế quản lý" className="mt-1 size-4 shrink-0 text-emerald-600" />;
    }

    // Dòng phụ dưới tên: biểu hiện (dị ứng) hoặc năm phát hiện (bệnh mạn tính), rồi ghi chú.
    const subtitleLines: string[] = [];
    if ('reaction' in entry && entry.reaction) {
      subtitleLines.push(entry.reaction);
    }
    if ('recovered' in entry && entry.diagnosedYear !== null) {
      subtitleLines.push(`Phát hiện năm ${entry.diagnosedYear}`);
    }
    if (entry.note) {
      subtitleLines.push(entry.note);
    }

    return <li key={entry.id} className="py-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <p className="text-base leading-snug font-semibold wrap-anywhere text-ink">{entry.name}</p>
          {'type' in entry && <span className="rounded-full bg-rose-50 px-2.5 py-1 text-xs leading-4 font-semibold text-rose-700">{allergyLabels[entry.type]}</span>}
          {'recovered' in entry && <ConditionBadge recovered={entry.recovered} />}
          {sourceBadge}
        </div>
        {actionsElement}
      </div>
      {subtitleLines.map((line, index) => <p key={index} className={`mt-1 whitespace-pre-wrap wrap-anywhere ${BODY_SMALL}`}>{line}</p>)}
    </li>;
  }

  /** Một cột trong trang: tiêu đề + nút thêm ở trên, danh sách khai báo ở dưới. */
  function renderColumn(kind: HealthKind) {
    let entries: (Allergy | Condition)[] = data.conditions;
    let title = 'Tiền sử mãn tính';
    let addLabel = 'Thêm bệnh';
    let emptyText = 'Chưa khai báo bệnh mạn tính.';
    let icon = <HeartPulse className="size-5 text-icon-health" />;
    if (kind === 'allergies') {
      entries = data.allergies;
      title = 'Tiền sử dị ứng';
      addLabel = 'Thêm dị ứng';
      emptyText = 'Chưa khai báo dị ứng.';
      icon = <ShieldAlert className="size-5 text-icon-alert" />;
    }

    let list = <p className={`m-5 rounded-xl border border-dashed border-slate-300 p-4 sm:m-6 ${BODY_SMALL}`}>{emptyText}</p>;
    if (entries.length > 0) {
      list = <ul className="divide-y divide-slate-200 px-5 sm:px-6">{entries.map(entry => renderEntry(entry, kind))}</ul>;
    }

    const headingId = `${kind}-heading`;
    const addButton = <button type="button" disabled={busy} aria-haspopup="dialog" className={addTextButtonClass} onClick={event => open({ kind }, event.currentTarget)}><Plus aria-hidden="true" className="size-4" />{addLabel}</button>;

    return <section id={kind} aria-labelledby={headingId} className="scroll-mt-24 min-w-0 rounded-lg border border-slate-300 bg-white pb-2 shadow-card">
      <div className="border-b border-slate-200 pb-5">
        <PanelHeader id={headingId} title={title} icon={icon} bareIcon action={addButton} />
      </div>
      {list}
    </section>;
  }

  return <div className="space-y-6">
    <Feedback error={editor || deleting ? '' : error} success={success} />
    {renderColumn('allergies')}
    {renderColumn('conditions')}
    {deleting && <PatientModal title="Xóa khai báo" size="confirm" onClose={closeDeleting}>
      <div className={`${PATIENT_MODAL_BODY} space-y-4`}>
        <Feedback error={error} />
        <p className="text-base font-medium wrap-anywhere text-ink-muted">Xóa khai báo <strong className="font-semibold text-ink">{deleting.entry.name}</strong>? Thao tác này không hoàn tác được.</p>
      </div>
      <footer className={PATIENT_MODAL_FOOTER}>
        <button autoFocus type="button" disabled={busy} className={secondaryClass} onClick={closeDeleting}>Giữ lại</button>
        <button type="button" disabled={busy} onClick={remove} className={BUTTON_DANGER}>{busy ? 'Đang xóa…' : 'Xóa khai báo'}</button>
      </footer>
    </PatientModal>}
    {editor && <PatientModal title={editorTitle(editor)} onClose={() => { if (!busy) closeEditor(); }}>
      <form onSubmit={save} className={PATIENT_MODAL_FORM}>
        <div className={`${PATIENT_MODAL_BODY} space-y-4`}>
          <Feedback error={error} />
          <fieldset disabled={busy} className={PATIENT_MODAL_GRID}>
            <div className="min-[480px]:col-span-2">
              <Field required label={editor.kind === 'allergies' ? 'Tác nhân gây dị ứng' : 'Tên bệnh'} id="healthName"
                hint={editor.kind === 'allergies' ? 'Chưa biết tên thì ghi “Kháng sinh chưa rõ tên” rồi mô tả thêm trong ghi chú.' : undefined}>
                <input id="healthName" name="healthName" required maxLength={255} defaultValue={editor.entry ? editor.entry.name : ''} className={inputClass} />
              </Field>
            </div>
            {editor.kind === 'allergies' ? <AllergyFields entry={editor.entry} busy={busy} /> : <ConditionFields entry={editor.entry} />}
            <div className="min-[480px]:col-span-2">
              <Field label="Ghi chú" id="healthNote" hint={editor.kind === 'allergies' ? 'Tối đa 200 ký tự. Nên ghi hoàn cảnh xảy ra phản ứng và những thuốc đã dùng mà không bị dị ứng.' : 'Tối đa 200 ký tự.'}>
                <textarea id="healthNote" name="healthNote" maxLength={200} rows={3} defaultValue={noteOf(editor.entry)} className={inputClass} />
              </Field>
            </div>
          </fieldset>
        </div>
        <footer className={PATIENT_MODAL_FOOTER}>
          <button type="button" disabled={busy} className={secondaryClass} onClick={closeEditor}>Hủy</button>
          <button type="submit" disabled={busy} className={primaryClass}>{busy ? 'Đang lưu…' : 'Lưu khai báo'}</button>
        </footer>
      </form>
    </PatientModal>}
  </div>;
}

function editorTitle(editor: Editor): string {
  const action = editor.entry ? 'Chỉnh sửa' : 'Thêm';
  const subject = editor.kind === 'allergies' ? 'dị ứng' : 'bệnh mạn tính';
  return `${action} ${subject}`;
}

function noteOf(entry: Allergy | Condition | undefined): string {
  if (entry && entry.note) {
    return entry.note;
  }
  return '';
}

function ConditionBadge({ recovered }: { recovered: boolean }) {
  if (recovered) {
    return <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs leading-4 font-semibold text-emerald-700">Đã khỏi / ổn định</span>;
  }
  return <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs leading-4 font-semibold text-amber-800">Đang theo dõi</span>;
}

function AllergyFields({ entry, busy }: { entry?: Allergy; busy: boolean }) {
  let type: Allergy['type'] = 'DRUG';
  let reaction = '';
  if (entry) {
    type = entry.type;
    if (entry.reaction) reaction = entry.reaction;
  }
  return <>
    <Field label="Loại dị ứng" id="allergyType">
      <FormSelect label="Loại dị ứng" id="allergyType" name="allergyType" floatingResults disabled={busy} defaultValue={type} className={selectClass}>
        {Object.entries(allergyLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
      </FormSelect>
    </Field>
    <Field label="Biểu hiện dị ứng" id="reaction">
      <input id="reaction" name="reaction" maxLength={255} defaultValue={reaction} placeholder="Ví dụ: nổi mẩn, ngứa…" className={inputClass} />
    </Field>
  </>;
}

function ConditionFields({ entry }: { entry?: Condition }) {
  let year = '';
  let recovered = false;
  if (entry) {
    recovered = entry.recovered;
    if (entry.diagnosedYear !== null) year = String(entry.diagnosedYear);
  }
  return <>
    <Field label="Năm phát hiện" id="diagnosedYear">
      <input id="diagnosedYear" name="diagnosedYear" type="number" min={1900} max={businessNow().getFullYear()} defaultValue={year} placeholder="Ví dụ: 2023" className={inputClass} />
    </Field>
    <label className="flex items-center gap-2 self-end pb-2.5 text-base font-medium text-ink">
      <input type="checkbox" name="recovered" defaultChecked={recovered} className="size-5 accent-primary" /> Đã khỏi
    </label>
  </>;
}
