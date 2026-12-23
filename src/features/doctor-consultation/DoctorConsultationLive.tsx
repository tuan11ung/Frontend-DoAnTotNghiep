'use client';
import { handleClinicalTextKeyDown } from './clinical-text-shortcuts';
import { checkMedicineAllergy, resolvePrescriptionMedicine, type PrescriptionMedicineLookup } from './prescription-allergy';
import {useConsultationTab} from './hooks/use-consultation-tab';
import {ArrowLeft, Save, X} from 'lucide-react';
import {UnderlineTabs} from '@/src/shared/components/UnderlineTabs';
import {ScrollableTable} from '@/src/shared/components/ScrollableTable';
import {ToastMessage} from '@/src/shared/components/ToastMessage';
import {SuccessResult} from '@/src/shared/components/SuccessResult';
import {RequiredMark} from '@/src/shared/components/RequiredMark';

import {type FormEvent, useCallback, useEffect, useRef, useState} from 'react';
import Link from 'next/link';
import {clearEncounterDraft, useEncounterDraft} from '@/src/shared/lib/encounter-draft';
import {
    type ClinicalAllergy,
    type ClinicalCondition,
    type ClinicalPatient,
    consultationApi,
    type EncounterDetail,
    type PrescriptionDraft
} from './api/consultation-api';
import {EncounterDraftNotice} from './components/EncounterDraftNotice';
import {ProfileFrame} from './components/ProfileSection';
import {PatientInfoCard} from './components/PatientInfoCard';
import {DoctorHealthHistory} from './components/DoctorHealthHistory';
import {Icd10Picker} from './Icd10Picker';
import {clearPrescriptionDraft, DoctorPrescriptionLive} from './DoctorPrescriptionLive';
import {DoctorOrdersLive} from './DoctorOrdersLive';
import {DoctorHistoryLive} from './DoctorHistoryLive';
import {clinicalButton, clinicalCard, clinicalField} from './components/clinical-ui';
import {businessNow} from '@/src/shared/lib/business-time';

const consultationTabs = ['profile', 'history', 'clinical', 'orders', 'prescription', 'conclusion'];

function patientAge(dob: string) {
    const birthDate = new Date(`${dob.slice(0, 10)}T00:00:00`);
    if (Number.isNaN(birthDate.getTime())) return null;
    const now = businessNow();
    let age = now.getFullYear() - birthDate.getFullYear();
    if (now < new Date(now.getFullYear(), birthDate.getMonth(), birthDate.getDate())) age--;
    return age >= 0 ? age : null;
}

function patientInitials(fullName: string) {
    const parts = fullName.trim().split(/\s+/).filter(Boolean);
    return parts.length > 1
        ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toLocaleUpperCase('vi-VN')
        : (parts[0]?.slice(0, 2) || '?').toLocaleUpperCase('vi-VN');
}

export function DoctorConsultationLive({encounterId, patientId}: { encounterId: number; patientId: number }) {
    const [data, setData] = useState<{
        encounter: EncounterDetail;
        patient: ClinicalPatient;
        allergies: ClinicalAllergy[];
        conditions: ClinicalCondition[]
    } | null>(null);
    const [error, setError] = useState('');
    const [revision, setRevision] = useState(0);
    const [completedEncounterId, setCompletedEncounterId] = useState<number | null>(null);
    useEffect(() => {
        if (completedEncounterId === encounterId) return;
        if (!Number.isSafeInteger(encounterId) || encounterId <= 0 || !Number.isSafeInteger(patientId) || patientId <= 0) return;
        const controller = new AbortController();
        Promise.all([consultationApi.detail(encounterId, patientId, controller.signal), consultationApi.patient(patientId, controller.signal), consultationApi.allergies(patientId, controller.signal), consultationApi.conditions(patientId, controller.signal)])
            .then(([encounter, patient, allergies, conditions]) => {
                if (!controller.signal.aborted) {
                    setData({encounter, patient, allergies, conditions});
                    setError('');
                }
            })
            .catch(e => {
                if (!controller.signal.aborted) setError(e instanceof Error ? e.message : 'Không thể tải hồ sơ lượt khám.');
            });
        return () => controller.abort();
    }, [encounterId, patientId, revision, completedEncounterId]);
    if (!Number.isSafeInteger(patientId) || patientId <= 0 || !Number.isSafeInteger(encounterId) || encounterId <= 0) return <section
        className="p-8"><h1 className="text-xl font-bold">Chưa xác định được lượt khám</h1><p className="my-4">Mở hồ sơ
        từ bệnh nhân đang khám trong hàng chờ.</p><Link href="/doctor/queue" className="font-bold text-primary">Về hàng
        chờ</Link></section>;
    if (completedEncounterId === encounterId) return <main className="flex min-h-[70dvh] items-center justify-center bg-slate-50 px-4 py-12" aria-live="polite">
        <SuccessResult headingLevel={1} title="Hoàn tất ca khám thành công!"
                       description="Thông tin đã được lưu. Bệnh án đã khóa chỉnh sửa và quyền truy cập hồ sơ điều trị đã đóng."
                       actionLabel="Trở về hàng chờ" actionHref="/doctor/queue"
                       actionIcon={<ArrowLeft aria-hidden="true" className="size-4" />} />
    </main>;
    if (error) return <section className="p-8"><p role="alert" className="text-rose-700">{error}</p>
        <button className={`${clinicalButton} mt-4`} type="button" onClick={() => {
            setError('');
            setRevision(v => v + 1);
        }}>Thử lại
        </button>
        <Link href="/doctor/queue" className="ml-4 text-primary">Về hàng chờ</Link></section>;
    if (!data) return <p role="status" className="p-8">Đang tải bệnh án và thông tin dị ứng…</p>;
    return <ConsultationWorkspace key={data.encounter.encounterId} initial={data.encounter} patient={data.patient}
                                  allergies={data.allergies} conditions={data.conditions} onClosed={() => {
        setData(null);
        setError('');
        setCompletedEncounterId(encounterId);
    }}/>;
}

function ConsultationWorkspace({
                                   initial,
                                   patient,
                                   allergies: initialAllergies,
                                   conditions: initialConditions,
                                   onClosed
                               }: {
    initial: EncounterDetail;
    patient: ClinicalPatient;
    allergies: ClinicalAllergy[];
    conditions: ClinicalCondition[];
    onClosed: () => void
}) {
    const [allergies, setAllergies] = useState(initialAllergies);
    const [conditions, setConditions] = useState(initialConditions);
    const [healthDirty, setHealthDirty] = useState(false);
    const [encounter, setEncounter] = useState(initial);
    const [requestedTab, setTab] = useConsultationTab(consultationTabs);
    // Old conclusion links now open the combined prescription and conclusion tab.
    const tab = requestedTab === 'conclusion' ? 'prescription' : requestedTab;
    const [ordersVisited, setOrdersVisited] = useState(tab === 'orders');
    const [notes, setNotes] = useState(initial.clinicalNotes ?? '');
    const [diagnoses, setDiagnoses] = useState(initial.diagnoses.map(d => ({
        icd10Id: d.icd10Id,
        diagnosisText: d.diagnosisText || d.icd10Name || '',
        primary: d.primary,
        icd10Code: d.icd10Code
    })));
    const [conclusion, setConclusion] = useState(initial.finalConclusion ?? '');
    const [prescriptionNote, setPrescriptionNote] = useState('');
    const [notable, setNotable] = useState(initial.notable);
    const [notableReason, setNotableReason] = useState(initial.notableReason ?? '');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const lock = useRef(false);
    const [prescription, setPrescription] = useState<PrescriptionDraft>();
    const [prescriptionReady, setPrescriptionReady] = useState(false);
    const [prescriptionMedicines, setPrescriptionMedicines] = useState<PrescriptionMedicineLookup[]>([]);
    const [prescriptionBlockReason, setPrescriptionBlockReason] = useState('Đơn thuốc chưa tải xong.');
    const onDraftChange = useCallback((draft: PrescriptionDraft | undefined, ready: boolean, medicines: PrescriptionMedicineLookup[], blockReason: string) => {
        setPrescriptionBlockReason(blockReason);
        setPrescriptionMedicines(medicines);
        setPrescription(draft);
        setPrescriptionReady(ready);
    }, []);
    const editable = encounter.status === 'IN_PROGRESS';
    const savedSymptoms = encounter.symptoms ? encounter.symptoms : '';
    const savedNotes = encounter.clinicalNotes ? encounter.clinicalNotes : '';
    // BE cắt khoảng trắng và dòng trống ở đầu/cuối khi lưu, nên so sánh cũng phải bỏ chúng.
    const dirtyClinical = notes.trim() !== savedNotes.trim();
    // Màn hình không còn ô triệu chứng, nhưng vẫn gửi lại giá trị cũ để BE không xóa mất.
    const hasNotes = savedSymptoms.trim() !== '' || notes.trim() !== '';
    const savedDiagnoses = encounter.diagnoses.map(d => ({
        icd10Id: d.icd10Id,
        diagnosisText: d.diagnosisText || d.icd10Name || '',
        primary: d.primary
    }));
    const dirtyDiagnoses = JSON.stringify(savedDiagnoses) !== JSON.stringify(diagnoses.map(({
                                                                                                icd10Id,
                                                                                                diagnosisText,
                                                                                                primary
                                                                                            }) => ({
        icd10Id,
        diagnosisText,
        primary
    })));
    const baseline = JSON.stringify([encounter.symptoms ?? '', encounter.clinicalNotes ?? '', savedDiagnoses, encounter.finalConclusion ?? '', encounter.notable, encounter.notableReason ?? '']);
    const dirtyDraft = dirtyClinical || dirtyDiagnoses || conclusion !== (encounter.finalConclusion ?? '') || notable !== encounter.notable || notableReason !== (encounter.notableReason ?? '');
    const draftState = useEncounterDraft(encounter.encounterId, 'clinical', baseline,
        {notes, diagnoses, conclusion, notable, notableReason}, value => {
            if (typeof value.notes !== 'string' || value.notes.length > 10000 || !Array.isArray(value.diagnoses) || value.diagnoses.length > 50
                || value.diagnoses.some(d => !d || typeof d.diagnosisText !== 'string' || d.diagnosisText.length > 500 || (d.icd10Code != null && (typeof d.icd10Code !== 'string' || d.icd10Code.length > 50)) || typeof d.primary !== 'boolean' || (d.icd10Id != null && (!Number.isSafeInteger(d.icd10Id) || d.icd10Id <= 0)))
                || typeof value.conclusion !== 'string' || typeof value.notable !== 'boolean' || typeof value.notableReason !== 'string' || value.notableReason.length > 500 || value.conclusion.length > 1000) return false;
            setNotes(value.notes);
            setDiagnoses(value.diagnoses);
            setConclusion(value.conclusion);
            setNotable(value.notable);
            setNotableReason(value.notableReason);
            return true;
        }, dirtyDraft, dirtyDraft || healthDirty);

    async function save(action: () => Promise<EncounterDetail>, message: string) {
        if (draftState.hasConflict) {
            setError('Vui lòng chọn phục hồi hoặc bỏ nháp cũ trước khi lưu.');
            return;
        }
        if (lock.current) return;
        lock.current = true;
        setBusy(true);
        setError('');
        setNotice('');
        try {
            setEncounter(await action());
            setNotice(message);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Không thể lưu bệnh án.');
        } finally {
            lock.current = false;
            setBusy(false);
        }
    }

    function complete(event: FormEvent) {
        event.preventDefault();
        if (dirtyDiagnoses || healthDirty) {
            setError('Vui lòng lưu chẩn đoán và lưu hoặc hủy form dị ứng/tiền sử trước khi hoàn tất.');
            return;
        }
        if (!prescriptionReady) {
            setError('Vui lòng kiểm tra lại bản nháp đơn thuốc trước khi hoàn tất.');
            setTab('prescription');
            return;
        }
        void save(async () => {
            const orders = await consultationApi.orders(encounter.encounterId);
            if (orders.some(order => !['COMPLETED', 'CANCELLED'].includes(order.status))) throw new Error('Còn chỉ định CLS chưa hoàn tất. Vui lòng kiểm tra kết quả trước khi kết luận.');
            if (prescription?.medicines.length) {
                const freshAllergies = await consultationApi.allergies(patient.id);
                setAllergies(freshAllergies);
                for (const item of prescription.medicines) {
                    const lookup = prescriptionMedicines.find(m => m.hospitalMedicineId === item.hospitalMedicineId);
                    if (!lookup) throw new Error('Chưa kiểm tra được thành phần thuốc. Vui lòng kiểm tra lại đơn.');
                    const medicine = await resolvePrescriptionMedicine(lookup);
                    const reasons = checkMedicineAllergy(medicine, freshAllergies);
                    if (reasons.length) {
                        setTab('prescription');
                        throw new Error(`${medicine.medicineName}: ${reasons.join(' ')}`);
                    }
                }
            }
            // Ghi nhận lâm sàng chưa lưu thì lưu luôn, để bác sĩ không phải quay lại tab khám.
            // BE không nhận ghi nhận rỗng, nên khi không còn gì để lưu thì giữ bản cũ.
            if (dirtyClinical && hasNotes) {
                setEncounter(await consultationApi.clinical(encounter.encounterId, savedSymptoms.trim(), notes.trim()));
            }
            const result = await consultationApi.complete(encounter.encounterId, conclusion.trim(), notable, notableReason.trim(), prescription);
            clearPrescriptionDraft(encounter.encounterId);
            clearEncounterDraft(encounter.encounterId, 'clinical');
            clearEncounterDraft(encounter.encounterId, 'orders');
            onClosed();
            return result;
        }, 'Đã hoàn tất lượt khám.');
    }

    // Những điều đang làm nút "Xác nhận hoàn tất khám" bị mờ.
    const completeBlockers: string[] = [];
    if (!editable) {
        completeBlockers.push('Lượt khám không còn ở trạng thái đang khám.');
    }
    if (!encounter.diagnoses.some(d => d.primary)) {
        completeBlockers.push('Chưa lưu chẩn đoán chính.');
    }
    if (dirtyDiagnoses) {
        completeBlockers.push('Chẩn đoán đã sửa nhưng chưa lưu.');
    }
    if (healthDirty) {
        completeBlockers.push('Form dị ứng hoặc tiền sử chưa lưu hay huỷ.');
    }
    if (!prescriptionReady) {
        completeBlockers.push(prescriptionBlockReason);
    }

    const diagnosesValid = diagnoses.length > 0 && !diagnoses.some(d => !d.diagnosisText.trim()) && diagnoses.some(d => d.primary);
    // Cho lưu khi có ghi nhận lâm sàng hoặc chẩn đoán hợp lệ; đã có chẩn đoán thì phải hợp lệ mới được lưu.
    const canSaveClinical = diagnoses.length === 0 ? hasNotes : diagnosesValid;

    async function saveClinicalAndDiagnoses() {
        await save(async () => {
            let result = encounter;
            if (hasNotes) result = await consultationApi.clinical(encounter.encounterId, savedSymptoms.trim(), notes.trim());
            if (diagnoses.length > 0) {
                result = await consultationApi.diagnoses(encounter.encounterId, diagnoses.map(({icd10Id, diagnosisText, primary}) => ({icd10Id, diagnosisText, primary})));
            }
            return result;
        }, 'Đã lưu khám lâm sàng và chẩn đoán.');
    }

    const age = patientAge(patient.dob);
    return <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-7xl space-y-6">
            <header className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3">
                    <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full border border-tint-border bg-tint text-base font-semibold text-primary">{patientInitials(patient.fullName)}</span>
                    <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                        <h1 className="break-words text-2xl font-bold tracking-tight text-ink md:text-3xl">{patient.fullName}</h1>
                        {age !== null && <span className="rounded-lg border border-tint-border bg-tint px-2.5 py-0.5 text-xs font-semibold tabular-nums text-primary">{age} tuổi</span>}
                    </div>
                </div>
                <Link href="/doctor/queue" className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-navy transition-colors hover:bg-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                    <ArrowLeft aria-hidden="true" className="size-3.5" />Hàng chờ phòng khám
                </Link>
            </header>
            <UnderlineTabs compact ariaLabel="Các phần bệnh án" className="border-b border-slate-200"
                           items={[
                               {id: 'profile', label: 'Hồ sơ & tiền sử'},
                               {id: 'history', label: 'Lịch sử khám'},
                               {id: 'clinical', label: 'Khám lâm sàng & chẩn đoán'},
                               {id: 'orders', label: 'Chỉ định & kết quả CLS'},
                               {id: 'prescription', label: 'Kê đơn & kết luận'},
                           ]}
                           current={tab}
                           onSelect={id => {
                               if (id === 'orders') setOrdersVisited(true);
                               setTab(id);
                           }}/>
            <EncounterDraftNotice state={draftState} onChoice={() => setError('')}/>
            <ToastMessage message={error} tone="error" durationMs={6000} onDismiss={() => setError('')}/>{
                <ToastMessage message={notice} onDismiss={() => setNotice('')}/>}
            <div hidden={tab !== 'profile'}>
                <ProfileFrame>
                    <PatientInfoCard patient={patient}/>
                    <DoctorHealthHistory patientId={patient.id} allergies={allergies} conditions={conditions}
                                         editable={editable && !busy} onDirtyChange={setHealthDirty}
                                         onAllergy={entry => setAllergies(list => [entry, ...list.filter(a => a.id !== entry.id)])}
                                         onCondition={entry => setConditions(list => [entry, ...list.filter(c => c.id !== entry.id)])}/>
                </ProfileFrame>
            </div>
            {tab === 'history' && <DoctorHistoryLive patientId={patient.id} currentId={encounter.encounterId}/>}
            {tab === 'clinical' && <form onSubmit={e => {
                e.preventDefault();
                void saveClinicalAndDiagnoses();
            }} className="space-y-6">
                <section aria-label="Khám lâm sàng" className="space-y-4 rounded-lg border border-slate-300 bg-white p-5 shadow-card sm:p-6">
                    <h2 className="relative inline-block pb-2 text-lg font-bold text-ink after:absolute after:bottom-0 after:left-0 after:h-[3px] after:w-16 after:rounded-full after:bg-danger/80 after:content-['']">Khám lâm sàng</h2>
                    <div className="space-y-1 rounded-lg border border-tint-border bg-tint/70 p-4">
                        <p className="text-xs font-semibold text-primary">Lý do khám</p>
                        <p className="text-base text-ink">{encounter.appointReason || 'Chưa ghi lý do khám'}</p>
                    </div>
                    <fieldset disabled={!editable || busy} className="space-y-1.5">
                        <label htmlFor="clinical-notes" className="block text-sm font-semibold text-ink">Ghi nhận lâm sàng</label>
                        <textarea onKeyDown={handleClinicalTextKeyDown} id="clinical-notes" maxLength={10000} rows={6} value={notes}
                                  onChange={e => setNotes(e.target.value)}
                                  placeholder="Nhập triệu chứng bệnh nhân mô tả, dấu hiệu thực thể khi thăm khám..."
                                  className="w-full rounded-xl border border-slate-300 bg-white p-3.5 text-sm text-ink placeholder:text-ink-muted focus-visible:outline-2 focus-visible:outline-primary disabled:bg-slate-100"
                                  aria-describedby="clinical-notes-help"/>
                        <p id="clinical-notes-help" className="text-xs text-ink-muted">
                            Ghi triệu chứng bệnh nhân mô tả và các dấu hiệu ghi nhận khi thăm khám. Enter để lưu. Alt+Enter để xuống dòng.
                        </p>
                    </fieldset>
                </section>
                <section aria-label="Chẩn đoán" className="space-y-4 rounded-lg border border-slate-300 bg-white p-5 shadow-card sm:p-6">
                    <div className="flex items-start justify-between gap-2">
                        <h2 className="relative inline-block pb-2 text-lg font-bold text-ink after:absolute after:bottom-0 after:left-0 after:h-[3px] after:w-16 after:rounded-full after:bg-danger/80 after:content-['']">Chẩn đoán</h2>
                    </div>
                    <fieldset disabled={!editable || busy} className="grid items-stretch gap-6 lg:grid-cols-2">
                        <div className="flex min-w-0 flex-col gap-2.5">
                            <p className="text-sm font-semibold text-ink">Thêm chẩn đoán</p>
                            {editable && <Icd10Picker disabled={busy || diagnoses.length >= 50}
                                                      selectedIds={diagnoses.flatMap(d => d.icd10Id ? [d.icd10Id] : [])}
                                                      onSelect={item => setDiagnoses(old => old.some(d => d.icd10Id === item.id) || old.length >= 50 ? old : [...old, {
                                                          icd10Id: item.id,
                                                          icd10Code: item.code,
                                                          diagnosisText: item.name,
                                                          primary: old.length === 0
                                                      }])}/>}
                            {!editable && <p className="text-sm text-slate-500">Lượt khám đã khóa chỉnh sửa.</p>}
                        </div>
                        <div className="flex min-w-0 flex-col gap-2.5">
                            <div className="flex items-center gap-2"><p className="text-sm font-semibold text-ink">Chẩn đoán đã chọn<RequiredMark/></p><span aria-label={`${diagnoses.length} chẩn đoán`} className="inline-flex min-w-5 items-center justify-center rounded-full border border-tint-border bg-tint px-1.5 text-xs font-semibold leading-5 tabular-nums text-primary">{diagnoses.length}</span></div>
                            {!diagnoses.length && <p className="flex min-h-[20rem] flex-1 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-ink-muted">Chưa có chẩn đoán được chọn.</p>}
                            {diagnoses.length > 0 && <ScrollableTable label="Danh sách chẩn đoán đã chọn" maxHeight="20rem"
                                                                      stickyHeader={false}
                                                                      className="space-y-2 pr-2 [scrollbar-gutter:stable]">{diagnoses.map((d, index) =>
                                <div key={index} className={`flex items-start justify-between gap-2.5 rounded-lg border p-3 ${d.primary ? 'border-tint-border bg-tint/45' : 'border-slate-200 bg-white'}`}>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-baseline gap-2">
                                            <span className="shrink-0 text-sm font-bold tabular-nums text-primary">{d.icd10Code || 'Bổ sung'}</span>
                                            <span aria-label={`Nội dung chẩn đoán ${d.icd10Code || index + 1}`} className="min-w-0 whitespace-pre-wrap text-sm text-ink [overflow-wrap:anywhere]">{d.diagnosisText || 'Chưa có nội dung chẩn đoán'}</span>
                                        </div>
                                        <label className="mt-1.5 inline-flex cursor-pointer items-center gap-1.5">
                                            <input name="primary" type="radio" required checked={d.primary} className="accent-primary"
                                                   onChange={() => setDiagnoses(items => items.map((item, i) => ({...item, primary: i === index})))}/>
                                            <span className={`text-xs font-semibold ${d.primary ? 'text-primary' : 'text-ink-muted'}`}>Bệnh chính</span>
                                        </label>
                                    </div>
                                    <button type="button" aria-label={`Xóa chẩn đoán ${d.icd10Code || index + 1}`}
                                            className="rounded-lg p-1 text-ink-muted hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-primary-pressed"
                                            onClick={() => setDiagnoses(items => items.filter((_, i) => i !== index))}>
                                        <X aria-hidden="true" className="size-4"/>
                                    </button>
                                </div>)}</ScrollableTable>}
                        </div>
                    </fieldset>
                    <div className="flex flex-col justify-between gap-2 border-t border-slate-200 pt-4 sm:flex-row sm:items-center">
                        <p className="text-sm text-ink-muted">Chọn ít nhất một chẩn đoán và đánh dấu bệnh chính trước khi lưu.</p>
                        <button data-clinical-save type="submit" disabled={!editable || busy || !canSaveClinical}
                                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-navy px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50">
                            <Save aria-hidden="true" className="size-4"/>Lưu khám &amp; chẩn đoán
                        </button>
                    </div>
                </section>
            </form>}
            {/* Keep the draft mounted after the first visit, scoped to this encounter's workspace. */}
            {(ordersVisited || tab === 'orders') && <div hidden={tab !== 'orders'}><DoctorOrdersLive encounterId={encounter.encounterId}
                                                                               patientId={patient.id}
                                                                               editable={editable}/></div>}
            <div hidden={tab !== 'prescription'} className="space-y-5"><DoctorPrescriptionLive encounterId={encounter.encounterId} note={prescriptionNote} setNote={setPrescriptionNote}
                                                                         patientName={patient.fullName}
                                                                         editable={editable} disabled={busy} allergies={allergies}
                                                                         onDraftChange={onDraftChange}/>
            {tab === 'prescription' &&
                <form aria-label="Kết luận lượt khám" className="space-y-5 rounded-lg border border-slate-300 bg-white p-5 shadow-card sm:p-6" onSubmit={complete}><h2 className="relative inline-block pb-2 text-lg font-bold text-ink after:absolute after:bottom-0 after:left-0 after:h-[3px] after:w-16 after:rounded-full after:bg-danger/80 after:content-['']">Kết luận lượt khám</h2>
                    <fieldset disabled={!editable || busy} className="space-y-4"><div className="grid items-start gap-5 lg:grid-cols-2"><label
                        className="block text-sm font-semibold text-ink">Kết luận cuối cùng<RequiredMark/><textarea onKeyDown={handleClinicalTextKeyDown} required maxLength={1000}
                                                                                        rows={3} value={conclusion} placeholder="Nhập tóm tắt chẩn đoán xác định, hướng xử trí và kế hoạch tái khám..."
                                                                                        onChange={e => setConclusion(e.target.value)}
                                                                                        className="mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-ink placeholder:text-ink-muted outline-none focus-visible:outline-2 focus-visible:outline-primary disabled:bg-slate-100"/></label><label className="block text-sm font-semibold text-ink">Lời dặn<textarea onKeyDown={handleClinicalTextKeyDown} maxLength={500} rows={3} value={prescriptionNote} onChange={e => setPrescriptionNote(e.target.value)} placeholder="Nhập lời dặn về chế độ ăn uống, sinh hoạt, theo dõi triệu chứng và thời điểm cần tái khám..." className="mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-ink placeholder:text-ink-muted outline-none focus-visible:outline-2 focus-visible:outline-primary disabled:bg-slate-100"/></label></div><label
                        className="flex items-center gap-3 text-sm"><input type="checkbox" checked={notable}
                                                                           onChange={e => setNotable(e.target.checked)}/>Đánh
                        dấu ca khám đáng chú ý để lãnh đạo xem xét</label>{notable &&
                        <label className="block text-sm font-bold">Lý do đáng chú ý<RequiredMark/><textarea onKeyDown={handleClinicalTextKeyDown} required maxLength={500}
                                                                                             value={notableReason}
                                                                                             onChange={e => setNotableReason(e.target.value)}
                                                                                             className={clinicalField}/></label>}
                        <div className="flex justify-end">
                        <button className="inline-flex items-center justify-center rounded-lg bg-navy px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-pressed disabled:opacity-50" type="submit"
                                disabled={completeBlockers.length > 0 || busy}>{busy ? 'Đang lưu…' : 'Xác nhận hoàn tất khám'}</button></div>
                        {completeBlockers.length > 0 &&
                            <ul role="status" className="list-inside list-disc text-right text-sm text-amber-800">
                                {completeBlockers.map(reason => <li key={reason}>{reason}</li>)}
                            </ul>}
                    </fieldset>
                    {!editable &&
                        <p role="status" className="text-sm text-emerald-800">Lượt khám đã đóng chỉnh sửa.</p>}</form>}
            </div>
        </div>
    </main>;
}
