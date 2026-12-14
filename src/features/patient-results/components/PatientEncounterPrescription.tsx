'use client';

import { Pill } from 'lucide-react';
import { useEffect, useState } from 'react';
import { GROUP_TITLE } from '@/src/shared/styles/public-typography';
import type { ResultEncounter } from '../models/types/patient-results.types';
import { loadPatientPrescription } from '../api/patient-results-api';
import { resultSecondary } from './patient-result-styles';

type Medicine = NonNullable<NonNullable<ResultEncounter['record']>['prescriptions']>[number];

/** Một thuốc trong đơn: liều và cách dùng là thông tin chính, các số liệu còn lại để nhỏ ở góc. */
function MedicineItem({ medicine, order }: { medicine: Medicine; order: number }) {
  const description = [medicine.strength, medicine.form].filter(Boolean).join(' · ');
  const instruction = [medicine.dose, medicine.usage].filter(value => value && value.trim()).join(' · ');
  let days: string | undefined;
  if (medicine.days) days = `${medicine.days} ngày`;
  const facts = [
    ['Đường dùng', medicine.route],
    ['Thời gian', days],
    ['Số lượng', medicine.quantity],
  ].filter(([, value]) => value && value.trim());

  return <li className="rounded-lg border border-slate-200 p-4">
    <div className="flex flex-wrap items-start gap-x-6 gap-y-3">
      <div className="flex min-w-0 flex-1 basis-56 items-start gap-3">
        <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-tint text-sm font-bold text-primary tabular-nums">{order}</span>
        <div className="min-w-0 flex-1">
          <h3 className="wrap-anywhere text-lg leading-6 font-bold text-ink">{medicine.name}</h3>
          {description && <p className="mt-0.5 wrap-anywhere text-sm text-ink-muted">{description}</p>}
        </div>
      </div>
      {facts.length > 0 && <dl className="flex flex-wrap gap-x-6 gap-y-2 pl-12 sm:justify-end sm:pl-0 sm:text-right">
        {facts.map(([label, value]) => <div key={label}>
          <dt className="text-xs text-ink-muted">{label}</dt>
          <dd className="text-sm font-semibold text-ink tabular-nums">{value}</dd>
        </div>)}
      </dl>}
    </div>
    {instruction && <p className="mt-3 flex flex-wrap items-baseline gap-x-2 rounded-lg bg-tint px-4 py-3">
      <span className="text-sm font-semibold text-primary">Liều dùng:</span>
      <span className="min-w-0 wrap-anywhere whitespace-pre-wrap text-lg leading-7 font-bold text-ink">{instruction}</span>
    </p>}
  </li>;
}

export function PatientEncounterPrescription({ encounter }: { encounter: ResultEncounter }) {
  const { id, patientId, source } = encounter;
  const [data, setData] = useState<Awaited<ReturnType<typeof loadPatientPrescription>> | null>(null);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    if (source !== 'api') return;
    const controller = new AbortController();
    loadPatientPrescription(Number(patientId), Number(id), controller.signal).then(result => {
      if (!controller.signal.aborted) setData(result);
    }).catch(cause => {
      if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : 'Không thể tải đơn thuốc.');
    });
    return () => controller.abort();
  }, [id, patientId, source, revision]);

  // Dữ liệu demo lấy thẳng từ hồ sơ; dữ liệu thật chờ API (undefined = đang tải).
  let medicines: Medicine[] | undefined;
  if (source === 'api') {
    if (data) medicines = data.medicines;
  } else {
    medicines = encounter.record?.prescriptions ?? [];
  }

  let count = '';
  if (medicines && medicines.length > 0) count = `${medicines.length} thuốc`;

  function retry() {
    setError('');
    setRevision(value => value + 1);
  }

  return <section aria-labelledby="patient-prescription" className="space-y-3 p-4 sm:p-6">
    <div className="flex flex-wrap items-baseline gap-x-2">
      <h2 id="patient-prescription" className={GROUP_TITLE}>Đơn thuốc của lần khám</h2>
      {count && <p className="text-sm text-ink-muted">{count}</p>}
    </div>
    {data?.note && <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
      <p className="text-sm text-ink-muted">Ghi chú của bác sĩ</p>
      <p className="wrap-anywhere whitespace-pre-wrap text-base font-medium text-ink">{data.note}</p>
    </div>}
    {error && <div className="flex flex-wrap items-center gap-3">
      <p role="alert" className="text-sm text-rose-800">{error}</p>
      <button type="button" className={resultSecondary} onClick={retry}>Thử lại</button>
    </div>}
    {!error && !medicines && <p role="status" className="text-sm text-ink-muted">Đang tải đơn thuốc…</p>}
    {!error && medicines && medicines.length === 0 && <div role="status" className="flex flex-col items-center gap-3 py-10 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-tint text-primary"><Pill aria-hidden="true" className="size-7" /></span>
      <p className="text-base font-medium text-ink-muted">Chưa có đơn thuốc được cung cấp cho lần khám này.</p>
    </div>}
    {!error && medicines && medicines.length > 0 && <ol className="space-y-3">
      {medicines.map((medicine, index) => <MedicineItem key={medicine.id} medicine={medicine} order={index + 1} />)}
    </ol>}
  </section>;
}
