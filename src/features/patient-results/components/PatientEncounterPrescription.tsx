'use client';

import { Pill } from 'lucide-react';
import { useEffect, useState } from 'react';
import { GROUP_TITLE } from '@/src/shared/styles/public-typography';
import type { ResultEncounter } from '../models/types/patient-results.types';
import { loadPatientPrescription } from '../api/patient-results-api';
import { resultSecondary } from './patient-result-styles';

type Medicine = NonNullable<NonNullable<ResultEncounter['record']>['prescriptions']>[number];

function displayText(value?: string) {
  if (value && value.trim()) return value;
  return '-';
}

/** Một dòng hướng dẫn uống thuốc: nhãn bên trái, nội dung bên phải. */
function Instruction({ label, value }: { label: string; value?: string }) {
  return <div className="grid grid-cols-[6rem_minmax(0,1fr)] items-baseline gap-3">
    <dt className="text-sm font-medium text-ink-muted">{label}</dt>
    <dd className="wrap-anywhere whitespace-pre-wrap text-lg leading-7 font-bold text-ink tabular-nums">{displayText(value)}</dd>
  </div>;
}

/** Thông tin cấp phát (số lượng, số ngày): chữ nhỏ vì người bệnh ít cần hơn cách uống. */
function Supply({ label, value }: { label: string; value?: string }) {
  return <div className="flex min-w-0 gap-1.5">
    <dt>{label}:</dt>
    <dd className="wrap-anywhere font-semibold text-ink tabular-nums">{displayText(value)}</dd>
  </div>;
}

/** Một thuốc: tên, rồi cách uống, cuối cùng là số lượng và số ngày. */
function MedicineItem({ medicine, order }: { medicine: Medicine; order: number }) {
  const parts = [medicine.strength];
  if (medicine.route && medicine.route.trim()) parts.push(`Đường dùng: ${medicine.route.trim()}`);
  if (!medicine.quantity) parts.push(medicine.form);
  const description = parts.filter(Boolean).join(' · ');
  // Dạng thuốc là đơn vị đếm nên đứng cạnh số lượng: "15 viên".
  let quantity = medicine.quantity;
  if (quantity && medicine.form && medicine.form.trim()) quantity = `${quantity} ${medicine.form.trim().toLocaleLowerCase('vi')}`;
  let days: string | undefined;
  if (medicine.days) days = `${medicine.days} ngày`;

  return <li className="px-4 py-4 sm:px-6">
    <div className="flex items-start gap-3">
      <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-tint text-sm font-bold text-primary tabular-nums">{order}</span>
      <div className="min-w-0 flex-1">
        <h3 className="wrap-anywhere text-lg leading-6 font-bold text-ink">{medicine.name}</h3>
        {description && <p className="mt-0.5 wrap-anywhere text-sm text-ink-muted">{description}</p>}
      </div>
    </div>
    {/* Màn rộng thụt vào cho thẳng với tên thuốc; màn hẹp dùng hết chiều ngang. */}
    <div className="mt-3 sm:pl-12">
      <dl className="space-y-1">
        <Instruction label="Liều dùng" value={medicine.dose} />
        <Instruction label="Cách dùng" value={medicine.usage} />
      </dl>
      <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm text-ink-muted">
        <Supply label="Số lượng" value={quantity} />
        <Supply label="Số ngày dùng" value={days} />
      </dl>
    </div>
  </li>;
}

/** Đơn thuốc đã tải sẵn (bác sĩ xem lại ca khám cũ) thì không gọi API bệnh nhân. */
export type LoadedPrescription = { medicines: Medicine[]; note?: string | null };

export function PatientEncounterPrescription({ encounter, preloaded }: { encounter: ResultEncounter; preloaded?: LoadedPrescription }) {
  const { id, patientId, source } = encounter;
  const hasPreloaded = preloaded !== undefined;
  const [data, setData] = useState<Awaited<ReturnType<typeof loadPatientPrescription>> | null>(null);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    if (source !== 'api' || hasPreloaded) return;
    const controller = new AbortController();
    loadPatientPrescription(Number(patientId), Number(id), controller.signal).then(result => {
      if (!controller.signal.aborted) setData(result);
    }).catch(cause => {
      if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : 'Không thể tải đơn thuốc.');
    });
    return () => controller.abort();
  }, [id, patientId, source, revision, hasPreloaded]);

  // Dữ liệu demo lấy thẳng từ hồ sơ; dữ liệu thật chờ API (undefined = đang tải).
  let medicines: Medicine[] | undefined;
  let note: string | null | undefined;
  if (preloaded) {
    medicines = preloaded.medicines;
    note = preloaded.note;
  } else if (source === 'api') {
    if (data) {
      medicines = data.medicines;
      note = data.note;
    }
  } else {
    medicines = encounter.record?.prescriptions ?? [];
  }

  let count = 0;
  if (medicines) count = medicines.length;

  function retry() {
    setError('');
    setRevision(value => value + 1);
  }

  return <section aria-labelledby="patient-prescription">
    <div className="flex flex-wrap items-baseline gap-x-2 px-4 py-4 sm:px-6">
      <h2 id="patient-prescription" className={GROUP_TITLE}>Đơn thuốc của lần khám</h2>
      {count > 0 && <p className="min-w-6 self-center rounded-full bg-tint px-2 text-center text-xs leading-6 font-bold text-primary tabular-nums">
        {count}<span className="sr-only"> thuốc</span>
      </p>}
    </div>
    {/* Ghi chú của bác sĩ được tô nền giống khối chẩn đoán ở tab Tổng quan để không bị chìm. */}
    {note && <div className="border-t border-tint-border bg-tint/60 px-4 py-3 sm:px-6">
      <h3 className="text-sm font-bold text-primary">Ghi chú của bác sĩ</h3>
      <p className="mt-1 wrap-anywhere whitespace-pre-wrap text-lg leading-7 font-semibold text-ink">{note}</p>
    </div>}
    {error && <div className="flex flex-wrap items-center gap-3 px-4 pb-4 sm:px-6">
      <p role="alert" className="text-sm text-rose-800">{error}</p>
      <button type="button" className={resultSecondary} onClick={retry}>Thử lại</button>
    </div>}
    {!error && !medicines && <p role="status" className="px-4 pb-4 text-sm text-ink-muted sm:px-6">Đang tải đơn thuốc…</p>}
    {!error && medicines && medicines.length === 0 && <div role="status" className="flex flex-col items-center gap-3 py-10 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-tint text-primary"><Pill aria-hidden="true" className="size-7" /></span>
      <p className="text-base font-medium text-ink-muted">Chưa có đơn thuốc được cung cấp cho lần khám này.</p>
    </div>}
    {!error && medicines && medicines.length > 0 && <ol className="divide-y divide-slate-200 border-y border-slate-200">
      {medicines.map((medicine, index) => <MedicineItem key={medicine.id} medicine={medicine} order={index + 1} />)}
    </ol>}
  </section>;
}
