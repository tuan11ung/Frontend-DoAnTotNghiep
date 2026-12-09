'use client';

import { businessNow } from '@/src/shared/lib/business-time';
import { Modal } from '@/src/shared/components/Modal';
import { useRef, useState, type FormEvent } from 'react';
import { LockKeyhole, Pencil, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { BODY_SMALL, BUTTON_DANGER, CAPTION, DETAIL_TITLE, GROUP_TITLE, ITEM_TITLE } from '@/src/shared/styles/public-typography';
import { canEditHealth, type Allergy, type Condition, type ProfileData } from '../profile.types';
import type { ProfileActions } from '../use-profile';
import { PanelHeader } from '@/src/shared/components/PanelHeader';
import { Feedback, Field, inputClass, primaryClass, secondaryClass, secondarySmallClass } from './ProfileFields';

type Editor = { kind: 'allergies'; entry?: Allergy } | { kind: 'conditions'; entry?: Condition };
const allergyLabels = { DRUG: 'Thuốc', FOOD: 'Thực phẩm', OTHER: 'Khác' } satisfies Record<Allergy['type'], string>;

/** `embedded`: nằm trong container tab của trang hồ sơ nên bỏ khung card. */
export function HealthInfo({ data, actions, embedded = false }: { data: ProfileData; actions: ProfileActions; embedded?: boolean }) {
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
  function renderEntry(entry: Allergy | Condition, kind: 'allergies' | 'conditions') {
    const editable = canEditHealth(entry);
    return <li key={entry.id} className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <p className={`break-words ${ITEM_TITLE}`}>{entry.name}</p>
          {'type' in entry && <span className="rounded-md bg-tint px-2 py-0.5 text-xs leading-4 font-semibold text-primary">{allergyLabels[entry.type]}</span>}
        </div>
        {'reaction' in entry && <p className={`mt-1 ${BODY_SMALL}`}>Biểu hiện: {entry.reaction || 'Chưa khai báo'}</p>}
        {'recovered' in entry && <p className={`mt-1 ${BODY_SMALL}`}>{entry.diagnosedYear ? `Phát hiện năm ${entry.diagnosedYear} · ` : ''}{entry.recovered ? 'Đã khỏi / ổn định theo khai báo' : 'Đang theo dõi'}</p>}
        {entry.note && <p className={`mt-1 whitespace-pre-wrap break-words ${BODY_SMALL}`}>Ghi chú: {entry.note}</p>}
        <span className={`mt-2 inline-flex items-center gap-1 rounded-md px-2 py-0.5 ${editable ? `bg-slate-100 ${CAPTION}` : 'bg-emerald-50 text-xs leading-4 font-semibold text-emerald-700'}`}>{editable ? 'Tự khai báo' : <><ShieldCheck className="size-3.5" />{entry.verified ? 'Đã được xác minh' : 'Ghi nhận bởi bác sĩ'}</>}</span>
      </div>
      {editable ? <div className="flex gap-1"><button type="button" disabled={busy} aria-label={`Sửa ${entry.name}`} className="cursor-pointer rounded-lg p-2 text-ink-muted disabled:cursor-not-allowed hover:bg-tint hover:text-primary focus-visible:outline-2 focus-visible:outline-primary" onClick={event => open(kind === 'allergies' ? { kind, entry: entry as Allergy } : { kind, entry: entry as Condition }, event.currentTarget)}><Pencil className="size-4" /></button><button type="button" disabled={busy} aria-label={`Xóa ${entry.name}`} className="cursor-pointer rounded-lg p-2 text-ink-muted disabled:cursor-not-allowed hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-rose-600" onClick={() => { setDeleting({ kind, entry }); setEditor(null); setError(''); setSuccess(''); }}><Trash2 className="size-4" /></button></div>
        : <LockKeyhole aria-label="Cơ sở y tế quản lý" className="mt-1 size-4 shrink-0 text-emerald-600" />}
    </li>;
  }
  const editorTitle = editor
    ? (editor.entry ? 'Chỉnh sửa ' : 'Thêm ') + (editor.kind === 'allergies' ? 'dị ứng' : 'bệnh mạn tính')
    : '';

  return <section id="health" aria-labelledby="health-heading" className={embedded ? 'scroll-mt-24' : 'scroll-mt-24 rounded-2xl border border-slate-200 bg-white shadow-sm'}>
    <PanelHeader id="health-heading" title="Thông tin sức khỏe" description="Tiền sử dị ứng và bệnh mạn tính, giúp bác sĩ kê đơn và điều trị an toàn." />
    <div className="space-y-8 p-5 sm:p-6">
      <Feedback error={editor || deleting ? '' : error} success={success} />
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className={GROUP_TITLE}>Dị ứng <span className="ml-1 text-sm font-medium text-ink-muted tabular-nums">({data.allergies.length})</span></h3>
          <button type="button" disabled={busy} aria-label="Thêm dị ứng" aria-haspopup="dialog" className={secondarySmallClass} onClick={event => open({ kind: 'allergies' }, event.currentTarget)}><Plus aria-hidden="true" className="size-4" />Thêm</button>
        </div>
        {data.allergies.length ? <ul className="space-y-2">{data.allergies.map(entry => renderEntry(entry, 'allergies'))}</ul> :
          <p className={`rounded-xl border border-dashed border-slate-200 p-4 ${BODY_SMALL}`}>Chưa khai báo dị ứng.</p>}
      </div>
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className={GROUP_TITLE}>Bệnh mạn tính <span className="ml-1 text-sm font-medium text-ink-muted tabular-nums">({data.conditions.length})</span></h3>
          <button type="button" disabled={busy} aria-label="Thêm bệnh mạn tính" aria-haspopup="dialog" className={secondarySmallClass} onClick={event => open({ kind: 'conditions' }, event.currentTarget)}><Plus aria-hidden="true" className="size-4" />Thêm</button>
        </div>
        {data.conditions.length ? <ul className="space-y-2">{data.conditions.map(entry => renderEntry(entry, 'conditions'))}</ul> :
          <p className={`rounded-xl border border-dashed border-slate-200 p-4 ${BODY_SMALL}`}>Chưa khai báo bệnh mạn tính.</p>}
      </div>
    </div>
    {deleting && (
      <Modal open size="md" aria-label="Xác nhận xóa khai báo" aria-describedby="health-delete-desc" onClose={() => { setDeleting(null); setError(''); }} dismissible={!busy}>
        <header className="shrink-0 border-b border-slate-100 px-5 py-4 sm:px-6">
          <h2 className={DETAIL_TITLE}>Xóa khai báo</h2>
        </header>
        <div className="space-y-4 p-5 sm:px-6">
          <Feedback error={error} />
          <p id="health-delete-desc" className="break-words text-base font-medium text-ink-muted">Xóa khai báo <strong className="font-semibold text-ink">{deleting.entry.name}</strong>? Thao tác này không hoàn tác được.</p>
        </div>
        <footer className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-slate-100 px-5 py-4 sm:px-6">
          <button autoFocus type="button" disabled={busy} className={secondaryClass} onClick={() => { setDeleting(null); setError(''); }}>Giữ lại</button>
          <button type="button" disabled={busy} onClick={remove} className={BUTTON_DANGER}><Trash2 aria-hidden="true" className="size-4" />{busy ? 'Đang xóa…' : 'Xóa khai báo'}</button>
        </footer>
      </Modal>
    )}
    {editor && (
      <Modal open size="lg" aria-label={editorTitle} onClose={closeEditor} dismissible={!busy}>
        <header className="shrink-0 border-b border-slate-100 px-5 py-4 sm:px-6">
          <h2 className={DETAIL_TITLE}>{editorTitle}</h2>
        </header>
        <form onSubmit={save} className="flex min-h-0 flex-col">
          <div className="min-h-0 space-y-4 overflow-y-auto p-5 sm:px-6">
            <Feedback error={error} success="" />
            <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field label={editor.kind === 'allergies' ? 'Tác nhân gây dị ứng *' : 'Tên bệnh *'} id="healthName">
                  <input id="healthName" name="healthName" required maxLength={255} defaultValue={editor.entry?.name ?? ''} aria-describedby={editor.kind === 'allergies' ? 'allergy-name-help' : undefined} className={inputClass} />
                </Field>
              </div>
              {editor.kind === 'allergies' && <p id="allergy-name-help" className={`sm:col-span-2 ${BODY_SMALL}`}>Nếu chưa biết tên, có thể ghi “Kháng sinh chưa rõ tên” rồi mô tả thêm trong ghi chú.</p>}
              {editor.kind === 'allergies' ? <>
                <Field label="Loại dị ứng" id="allergyType">
                  <select id="allergyType" name="allergyType" className={inputClass} defaultValue={editor.entry?.type ?? 'DRUG'}>
                    {Object.entries(allergyLabels).map(([type, label]) => <option value={type} key={type}>{label}</option>)}
                  </select>
                </Field>
                <Field label="Biểu hiện dị ứng" id="reaction">
                  <input id="reaction" name="reaction" maxLength={255} defaultValue={editor.entry?.reaction ?? ''} placeholder="Ví dụ: nổi mẩn, ngứa…" className={inputClass} />
                </Field>
              </> : <>
                <Field label="Năm phát hiện" id="diagnosedYear">
                  <input id="diagnosedYear" name="diagnosedYear" type="number" min={1900} max={businessNow().getFullYear()} defaultValue={editor.entry?.diagnosedYear ?? ''} placeholder="Ví dụ: 2023" className={inputClass} />
                </Field>
                <label className="flex items-center gap-2 self-center text-sm font-medium text-ink-muted">
                  <input type="checkbox" name="recovered" defaultChecked={editor.entry?.recovered ?? false} className="size-4 accent-primary" /> Đã khỏi
                </label>
              </>}
              <div className="sm:col-span-2">
                <Field label="Ghi chú (tối đa 200 ký tự)" id="healthNote">
                  <textarea id="healthNote" name="healthNote" aria-describedby={editor.kind === 'allergies' ? 'allergy-note-help' : undefined} maxLength={200} rows={3} defaultValue={editor.entry?.note ?? ''} className={inputClass} />
                </Field>
              </div>
              {editor.kind === 'allergies' && <p id="allergy-note-help" className={`sm:col-span-2 ${BODY_SMALL}`}>Nếu không nhớ rõ tên thuốc, ghi phần tên bạn nhớ và hoàn cảnh xảy ra phản ứng. Nếu dị ứng nhiều thuốc nhưng từng dùng một số thuốc không có phản ứng, hãy ghi rõ tên những thuốc đó.</p>}
            </fieldset>
          </div>
          <footer className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-slate-100 px-5 py-4 sm:px-6">
            <button type="button" disabled={busy} className={secondaryClass} onClick={closeEditor}>Hủy</button>
            <button type="submit" disabled={busy} className={primaryClass}>{busy ? 'Đang lưu…' : 'Lưu khai báo'}</button>
          </footer>
        </form>
      </Modal>
    )}
  </section>;
}
